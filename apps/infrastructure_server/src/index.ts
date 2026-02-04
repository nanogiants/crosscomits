import * as pulumi from '@pulumi/pulumi';

import { setupAutoScaling } from './autoscaling';
import { setupDns } from './dns';
import { setupEcr } from './ecr';
import { setupElasticCache } from './elastic-cache';
import { setupFargate } from './fargate';
import { setupLb } from './lb';
import { setupMongoDb } from './mongodb';
import { setupRds } from './rds';
import { setupCiRole } from './roles/ci_role';
import { setupS3 } from './s3';
import { setupSecurityGroups } from './security-groups';
import { getVpc } from './vpc';
import { setupWaf } from './waf';

export const setupAWS = async () => {
  const stack = pulumi.getStack();
  const config = new pulumi.Config();
  const resourceNamingKey = config.require('resource-naming-key');
  const resourceNamingShortKey = config.require('resource-naming-short-key');
  const domain = config.require('domain');

  // Resource naming short key cannot be longer than 20 characters
  if (resourceNamingShortKey.length > 20) {
    throw new Error('resourceNamingShortKey cannot be longer than 20 characters');
  }

  // Get VPC and Subnets
  const { vpc, subnets } = await getVpc();

  // Get Security Groups
  const { loadbalancerSecurityGroup, fargateSecurityGroup, dbSecurityGroup, redisCacheSecurityGroup, mongoDbSecurityGroup } =
    setupSecurityGroups({
      vpc,
      resourceNamingKey,
    });

  // Create a separate security group for MongoDB (DocumentDB)

  // Create a Load balancer
  const { loadbalancer, httpsTargetGroup } = await setupLb({
    securityGroup: loadbalancerSecurityGroup,
    subnets,
    vpc,
    domain,
    resourceNamingKey,
    resourceNamingShortKey,
  });

  setupWaf({ loadbalancer, resourceNamingKey });

  // Create a DNS record for the Load balancer.
  const dnsRecord = await setupDns({ loadbalancer, domain, resourceNamingKey });

  // Create an ECR repository
  const { repository, image } = await setupEcr({ resourceNamingKey });

  // Create an RDS instance
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const dbPassword = config.getSecret('dbPassword')!;
  const db = setupRds({ securityGroup: dbSecurityGroup, stack, resourceNamingKey, dbPassword });

  // MongoDB (DocumentDB) setup
  const mongoDbPassword = config.getSecret('mongoDbPassword');
  if (!mongoDbPassword) {
    throw new Error('mongoDbPassword must be set in Pulumi config');
  }
  const { endpoint: mongoDbEndpoint } = setupMongoDb({
    securityGroup: mongoDbSecurityGroup,
    resourceNamingKey,
    stack,
    dbPassword: mongoDbPassword,
  });

  const { redisCache, redisCacheEndpoint } = setupElasticCache({
    securityGroup: redisCacheSecurityGroup,
    resourceNamingKey: resourceNamingShortKey,
  });

  const { service, fargateTaskRole, cluster } = await setupFargate(
    {
      subnets,
      httpsTargetGroup,
      securityGroup: fargateSecurityGroup,
      image,
      resourceNamingKey,
    },
    {
      dependsOn: [loadbalancer, db, redisCache],
    },
  );

  // Setup autoscaling for dev
  if (stack === 'development') {
    setupAutoScaling({ ecsCluster: cluster, fargateService: service, resourceNamingKey });
  }

  // Create an S3 Bucket
  const { bucket } = await setupS3({ role: fargateTaskRole, resourceNamingKey, bucketName: 'bucket' });
  const { bucket: bucketH5PContent } = await setupS3({ role: fargateTaskRole, resourceNamingKey, bucketName: 'bucket-h5p-content' });
  const { bucket: bucketH5PTemp } = await setupS3({ role: fargateTaskRole, resourceNamingKey, bucketName: 'bucket-h5p-temp' });

  const githubDeployTaskRole = await setupCiRole({
    // eslint-disable-next-line
    // @ts-expect-error
    passRoleArns: [service.taskDefinition.executionRoleArn, service.taskDefinition.taskRoleArn],
    resourceNamingKey,
  });

  return {
    stack,
    dnsRecordName: dnsRecord.name,
    databaseUrl: pulumi.interpolate`${db.address}:${db.port}`,
    mongoDbEndpoint,
    repositoryName: repository.name,
    bucketName: bucket.bucket,
    h5pBucketName: bucketH5PContent.bucket,
    h5pTempBucketName: bucketH5PTemp.bucket,
    redisCacheEndpoint,
    serviceName: service.service.name,
    image,
    githubDeployRoleArn: githubDeployTaskRole.arn,
  };
};
