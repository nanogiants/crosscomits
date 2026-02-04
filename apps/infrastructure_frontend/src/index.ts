import * as pulumi from '@pulumi/pulumi';

import { setupAutoScaling } from './autoscaling';
import { setupDns } from './dns';
import { setupEcr } from './ecr';
import { setupFargate } from './fargate';
import { setupLb } from './lb';
import { setupCiRole } from './roles/ci_role';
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
  const { loadbalancerSecurityGroup, fargateSecurityGroup } = setupSecurityGroups({ vpc, resourceNamingKey });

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

  const { service, cluster } = await setupFargate(
    {
      subnets,
      httpsTargetGroup,
      securityGroup: fargateSecurityGroup,
      image,
      resourceNamingKey,
    },
    {
      dependsOn: [loadbalancer],
    },
  );

  // Setup autoscaling for dev
  if (stack === 'development') {
    setupAutoScaling({ ecsCluster: cluster, fargateService: service, resourceNamingKey });
  }

  const githubDeployTaskRole = await setupCiRole({
    // eslint-disable-next-line
    // @ts-expect-error
    passRoleArns: [service.taskDefinition.executionRoleArn, service.taskDefinition.taskRoleArn],
    resourceNamingKey,
  });

  return {
    stack,
    dnsRecordName: dnsRecord.name,
    repositoryName: repository.name,
    serviceName: service.service.name,
    image,
    githubDeployRoleArn: githubDeployTaskRole.arn,
  };
};
