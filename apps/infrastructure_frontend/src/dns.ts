import * as aws from '@pulumi/aws';

interface Options {
  loadbalancer: aws.lb.LoadBalancer;
  domain: string;
  resourceNamingKey: string;
}

export const setupDns = async ({ loadbalancer, domain, resourceNamingKey }: Options) => {
  // Get Hosted Zone for Route53
  const hostedZone = await aws.route53.getZone({ name: domain });
  // Create a DNS record for the Load balancer.
  const dnsRecord = new aws.route53.Record(
    `${resourceNamingKey}-dns`,
    {
      name: `${resourceNamingKey}.${domain}`,
      zoneId: hostedZone.zoneId,
      type: 'A',
      aliases: [
        {
          name: loadbalancer.dnsName,
          zoneId: loadbalancer.zoneId,
          evaluateTargetHealth: true,
        },
      ],
    },
    { dependsOn: loadbalancer },
  );

  return dnsRecord;
};
