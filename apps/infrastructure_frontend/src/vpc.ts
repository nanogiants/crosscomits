import * as aws from '@pulumi/aws';

export const getVpc = async () => {
  const vpc = await aws.ec2.getVpc({ default: true });
  const subnets = await aws.ec2.getSubnets({
    filters: [
      {
        name: 'vpc-id',
        values: [vpc.id],
      },
    ],
  });

  return {
    vpc,
    subnets,
  };
};
