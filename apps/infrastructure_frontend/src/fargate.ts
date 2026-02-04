import * as aws from '@pulumi/aws';
import * as awsx from '@pulumi/awsx';
import * as pulumi from '@pulumi/pulumi';

interface Options {
  subnets: aws.ec2.GetSubnetsResult;
  httpsTargetGroup: pulumi.Output<aws.lb.TargetGroup>;
  securityGroup: aws.ec2.SecurityGroup;
  image: string | pulumi.Output<string>;
  resourceNamingKey: string;
}

interface Options2 {
  dependsOn: pulumi.Resource[];
}
export const setupFargate = async (
  { subnets, httpsTargetGroup, securityGroup, image, resourceNamingKey }: Options,
  { dependsOn }: Options2,
) => {
  // Create an ECS Cluster to deploy into.
  const cluster = new aws.ecs.Cluster(
    `${resourceNamingKey}-cluster`,
    {
      name: `${resourceNamingKey}-cluster`,
    },
    {
      dependsOn,
    },
  );

  const fargateTaskRole = new aws.iam.Role(`${resourceNamingKey}-fargate-task-role`, {
    name: `${resourceNamingKey}-fargate-task-role`,
    assumeRolePolicy: JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Sid: '',
          Effect: 'Allow',
          Action: 'sts:AssumeRole',
          Principal: {
            Service: 'ecs-tasks.amazonaws.com',
          },
        },
      ],
    }),
  });

  // Create a Fargate Service and configure it to run our container image and use the load balancer via Target group.
  const service = new awsx.ecs.FargateService(
    `${resourceNamingKey}-service`,
    {
      name: `${resourceNamingKey}-service`,
      cluster: cluster.arn,
      networkConfiguration: {
        subnets: subnets.ids,
        securityGroups: [securityGroup.id],
        assignPublicIp: true,
      },
      taskDefinitionArgs: {
        family: `${resourceNamingKey}-task-definition`,
        taskRole: {
          roleArn: fargateTaskRole.arn,
        },

        executionRole: {
          args: {
            name: `${resourceNamingKey}-fargate-task-execution-role`,
          },
        },
        container: {
          name: `${resourceNamingKey}-container`,
          image,
          cpu: 128,
          memory: 512,
          essential: true,

          healthCheck: {
            command: ['CMD-SHELL', 'curl -f http://localhost/health || exit 1'],
            interval: 30,
            timeout: 3,
            retries: 2,
            startPeriod: 60,
          },
          portMappings: [
            {
              containerPort: 80,
              hostPort: 80,
              protocol: 'tcp',
              targetGroup: httpsTargetGroup,
            },
          ],
        },
      },
    },
    { dependsOn: [cluster] },
  );

  return {
    service,
    fargateTaskRole,
    cluster,
  };
};
