import * as aws from '@pulumi/aws';

interface Options {
  securityGroup: aws.ec2.SecurityGroup;
  resourceNamingKey: string;
}

export const setupElasticCache = ({ securityGroup, resourceNamingKey }: Options) => {
  // Create a parameter group with maxmemory-policy set to noeviction
  const redisParameterGroup = new aws.elasticache.ParameterGroup(`${resourceNamingKey}-redis-parameter-group`, {
    family: 'redis7',
    parameters: [
      {
        name: 'maxmemory-policy',
        value: 'noeviction',
      },
    ],
  });

  const redisCache = new aws.elasticache.Cluster(`${resourceNamingKey}-redis-cache`, {
    engine: 'redis',
    nodeType: 'cache.t2.micro', // noch unklar
    numCacheNodes: 1,
    parameterGroupName: redisParameterGroup.name,
    port: 6379,
    subnetGroupName: 'default',
    securityGroupIds: [securityGroup.id],
  });

  const redisCacheEndpoint = redisCache.cacheNodes.apply(nodes => nodes[0].address);
  return {
    redisCache,
    redisCacheEndpoint,
  };
};
