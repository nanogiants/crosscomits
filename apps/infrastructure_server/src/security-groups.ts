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

  const dbSecurityGroup = new aws.ec2.SecurityGroup(`${resourceNamingKey}-db-security-group`, {
    name: `${resourceNamingKey}-db-security-group`,
    description: `Allow access to the ${resourceNamingKey}-db`,
    vpcId: vpc.id,
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 3306,
        toPort: 3306,
        securityGroups: [fargateSecurityGroup.id],
      },
    ],
  });

  const redisCacheSecurityGroup = new aws.ec2.SecurityGroup(`${resourceNamingKey}-redis-cache-security-group`, {
    vpcId: vpc.id,
    description: `Allow access to the ${resourceNamingKey}-redis-cache`,
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 6379,
        toPort: 6379,
        securityGroups: [fargateSecurityGroup.id],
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

  const mongoDbSecurityGroup = new aws.ec2.SecurityGroup(`${resourceNamingKey}-mongodb-sg`, {
    vpcId: vpc.id,
    description: 'Security group for MongoDB (DocumentDB)',
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 27017,
        toPort: 27017,
        securityGroups: [fargateSecurityGroup.id],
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
    tags: { Name: `${resourceNamingKey}-mongodb-sg` },
  });

  return {
    loadbalancerSecurityGroup,
    fargateSecurityGroup,
    dbSecurityGroup,
    redisCacheSecurityGroup,
    mongoDbSecurityGroup,
  };
};
