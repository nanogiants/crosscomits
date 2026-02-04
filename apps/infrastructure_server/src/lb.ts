import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

interface Options {
  securityGroup: aws.ec2.SecurityGroup;
  subnets: aws.ec2.GetSubnetsResult;
  vpc: aws.ec2.GetVpcResult;
  domain: string;
  resourceNamingKey: string;
  resourceNamingShortKey?: string;
}

export const setupLb = async ({ securityGroup, subnets, vpc, domain, resourceNamingKey, resourceNamingShortKey }: Options) => {
  // Create a Load balancer
  const loadbalancer = new aws.lb.LoadBalancer(`${resourceNamingKey}-loadbalancer`, {
    name: `${resourceNamingShortKey ?? resourceNamingKey}-lb`,
    securityGroups: [securityGroup.id],
    subnets: subnets.ids,
  });

  // Create a Target group on port 80, the image container port
  // Output.create is a workaround, see: https://github.com/pulumi/pulumi-awsx/issues/820#issuecomment-1488660621
  const httpsTargetGroup = pulumi.Output.create(
    new aws.lb.TargetGroup(`${resourceNamingKey}-https-tg`, {
      name: `${resourceNamingShortKey ?? resourceNamingKey}-https-tg`,
      port: 80,
      targetType: 'ip',
      protocol: 'HTTP',
      vpcId: vpc.id,
      healthCheck: {
        path: '/health',
        interval: 30,
        timeout: 3,
        healthyThreshold: 2,
        unhealthyThreshold: 2,
      },
    }),
  );

  // Create a Listener for the Load balancer that redirects HTTP (port 80) to HTTPS (port 443)
  new aws.lb.Listener(
    `${resourceNamingKey}-http-listener`,
    {
      loadBalancerArn: loadbalancer.arn,
      port: 80,
      protocol: 'HTTP',
      defaultActions: [
        {
          type: 'redirect',
          redirect: {
            port: '443',
            protocol: 'HTTPS',
            statusCode: 'HTTP_301',
          },
        },
      ],
    },
    { parent: loadbalancer },
  );

  // Get ACM Certificate for HTTPS Listener
  const certificate = await aws.acm.getCertificate({
    domain,
    mostRecent: true,
  });
  // Create a HTTPS listener for the Load balancer
  new aws.lb.Listener(
    `${resourceNamingKey}-https-listener`,
    {
      loadBalancerArn: loadbalancer.arn,
      port: 443,
      protocol: 'HTTPS',
      sslPolicy: 'ELBSecurityPolicy-2016-08',
      certificateArn: certificate.arn,
      defaultActions: [
        {
          type: 'forward',
          targetGroupArn: httpsTargetGroup.arn,
        },
      ],
    },
    { parent: loadbalancer },
  );

  return {
    loadbalancer,
    httpsTargetGroup,
  };
};
