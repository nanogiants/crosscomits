import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';
import { Output } from '@pulumi/pulumi';

interface Options {
  passRoleArns: Output<string>[];
  resourceNamingKey: string;
}

export const setupCiRole = async ({ passRoleArns, resourceNamingKey }: Options) => {
  const caller = await aws.getCallerIdentity({});

  const githubDeployTaskRole = new aws.iam.Role(`${resourceNamingKey}-github-deploy-role`, {
    name: `${resourceNamingKey}-github-deploy-role`,
    assumeRolePolicy: JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: {
            Federated: `arn:aws:iam::${caller.accountId}:oidc-provider/token.actions.githubusercontent.com`,
          },
          Action: 'sts:AssumeRoleWithWebIdentity',
          Condition: {
            StringEquals: {
              'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
            },
            StringLike: {
              'token.actions.githubusercontent.com:sub': 'repo:nanogiants/crosscom-its:*',
            },
          },
        },
      ],
    }),
  });

  // This is used to allow the ci to pass the role to deploy the fargate task
  const githubDeployPolicy1 = new aws.iam.Policy(`${resourceNamingKey}-github-deploy-policy-fargate`, {
    name: `${resourceNamingKey}-github-deploy-policy-fargate`,
    policy: pulumi.all(passRoleArns).apply(passRoles =>
      JSON.stringify({
        Version: '2012-10-17',
        Statement: [
          {
            Sid: 'RegisterTaskDefinition',
            Effect: 'Allow',
            Action: ['ecs:RegisterTaskDefinition', 'ecs:DescribeTaskDefinition'],
            Resource: '*',
          },
          {
            Sid: 'PassRolesInTaskDefinition',
            Effect: 'Allow',
            Action: ['iam:PassRole'],
            Resource: passRoles,
          },
          {
            Sid: 'DeployService',
            Effect: 'Allow',
            Action: ['ecs:UpdateService', 'ecs:DescribeServices'],
            Resource: [`arn:aws:ecs:eu-central-1:${caller.accountId}:service/${resourceNamingKey}-cluster/${resourceNamingKey}-service`],
          },
        ],
      }),
    ),
  });

  // This is used to allow the ci to access ecr
  const githubDeployPolicy2 = new aws.iam.Policy(`${resourceNamingKey}-github-deploy-policy-ecr`, {
    name: `${resourceNamingKey}-github-deploy-policy-ecr`,
    policy: JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Action: ['ecr:*', 'cloudtrail:LookupEvents'],
          Resource: '*',
        },
        {
          Effect: 'Allow',
          Action: ['iam:CreateServiceLinkedRole'],
          Resource: '*',
          Condition: {
            StringEquals: {
              'iam:AWSServiceName': ['replication.ecr.amazonaws.com'],
            },
          },
        },
      ],
    }),
  });

  new aws.iam.RolePolicy(`${resourceNamingKey}-github-deploy-role-policy-fargate`, {
    name: `${resourceNamingKey}-github-deploy-role-policy-fargate`,
    role: githubDeployTaskRole,
    policy: githubDeployPolicy1.policy,
  });

  new aws.iam.RolePolicy(`${resourceNamingKey}-github-deploy-role-policy-ecr`, {
    name: `${resourceNamingKey}-github-deploy-role-policy-ecr`,
    role: githubDeployTaskRole,
    policy: githubDeployPolicy2.policy,
  });

  return githubDeployTaskRole;
};
