import * as aws from '@pulumi/aws';

interface Options {
  vpc: aws.ec2.GetVpcResult;
  resourceNamingKey: string;
}

export const setupSecurityGroups = ({ vpc, resourceNamingKey }: Options) => {
  const loadbalancerSecurityGroup = new aws.ec2.SecurityGroup(`${resourceNamingKey}-loadbalancer-security-group`, {
    name: `${resourceNamingKey}-loadbalancer-security-group`,
    description: `Allow access to the ${resourceNamingKey}-loadbalancer`,
    vpcId: vpc.id,
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 80,
        toPort: 80,
        cidrBlocks: ['0.0.0.0/0'],
      },
      {
        protocol: 'tcp',
        fromPort: 443,
        toPort: 443,
        cidrBlocks: ['0.0.0.0/0'],
      },
    ],
    egress: [
      {
        protocol: '-1',
        fromPort: 0,
        toPort: 0,
        cidrBlocks: ['0.0.0.0/0'],
        ipv6CidrBlocks: ['::/0'],
      },
    ],
  });

  const fargateSecurityGroup = new aws.ec2.SecurityGroup(`${resourceNamingKey}-fargate-security-group`, {
    name: `${resourceNamingKey}-fargate-security-group`,
    description: `Allow access to the ${resourceNamingKey}-fargate`,
    vpcId: vpc.id,
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 0,
        toPort: 65535,
        securityGroups: [loadbalancerSecurityGroup.id],
      },
    ],
    egress: [
      {
        protocol: '-1',
        fromPort: 0,
        toPort: 0,
        cidrBlocks: ['0.0.0.0/0'],
        ipv6CidrBlocks: ['::/0'],
      },
    ],
  });

  return {
    loadbalancerSecurityGroup,
    fargateSecurityGroup,
  };
};
