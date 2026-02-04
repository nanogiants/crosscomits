import * as aws from '@pulumi/aws';

interface Options {
  loadbalancer: aws.lb.LoadBalancer;
  resourceNamingKey: string;
}

// sets up a WAF (Web Application Firewall) rule for the load balancer
export const setupWaf = async ({ loadbalancer, resourceNamingKey }: Options) => {
  const webAcl = new aws.wafv2.WebAcl(`${resourceNamingKey}-webacl`, {
    defaultAction: { allow: {} },
    scope: 'REGIONAL',
    visibilityConfig: {
      cloudwatchMetricsEnabled: true,
      metricName: `${resourceNamingKey}-webacl`,
      sampledRequestsEnabled: true,
    },
    rules: [
      {
        /*
         * blocks common web attacks
         * https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-baseline.html#aws-managed-rule-groups-baseline-crs
         */
        name: 'AWS-AWSManagedRulesCommonRuleSet',
        priority: 1,
        overrideAction: { none: {} },
        statement: {
          managedRuleGroupStatement: {
            vendorName: 'AWS',
            name: 'AWSManagedRulesCommonRuleSet',
            ruleActionOverrides: [
              {
                name: 'SizeRestrictions_BODY',
                actionToUse: { allow: {} },
              },
            ],
          },
        },
        visibilityConfig: {
          cloudwatchMetricsEnabled: true,
          metricName: `${resourceNamingKey}-webacl-commonRules`,
          sampledRequestsEnabled: true,
        },
      },
      {
        /*
         * blocks bots and other hosts that are known to be malicious
         * https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-ip-rep.html#aws-managed-rule-groups-ip-rep-amazon
         */
        name: 'AWS-AWSManagedRulesAmazonIpReputationList',
        priority: 2,
        overrideAction: { none: {} },
        statement: {
          managedRuleGroupStatement: {
            vendorName: 'AWS',
            name: 'AWSManagedRulesAmazonIpReputationList',
          },
        },
        visibilityConfig: {
          cloudwatchMetricsEnabled: true,
          metricName: `${resourceNamingKey}-webacl-ipReputationRule`,
          sampledRequestsEnabled: true,
        },
      },
      {
        /*
         * blocks requests from IP addresses that exceed a specified threshold from all countries except Germany and the Netherlands
         */
        name: 'RateBasedRule',
        priority: 3,
        action: { block: {} },
        statement: {
          rateBasedStatement: {
            aggregateKeyType: 'IP',
            limit: 500,
            scopeDownStatement: {
              notStatement: {
                statements: [
                  {
                    geoMatchStatement: {
                      countryCodes: ['DE', 'NL'],
                    },
                  },
                ],
              },
            },
          },
        },
        visibilityConfig: {
          cloudwatchMetricsEnabled: true,
          metricName: `${resourceNamingKey}-webacl-rateBasedRule`,
          sampledRequestsEnabled: true,
        },
      },
    ],
  });

  // Associate the Web ACL with the ALB
  new aws.wafv2.WebAclAssociation(`${resourceNamingKey}-webacl-association`, {
    resourceArn: loadbalancer.arn,
    webAclArn: webAcl.arn,
  });
};
