import * as aws from '@pulumi/aws';
import { Cluster } from '@pulumi/aws/ecs';
import { FargateService } from '@pulumi/awsx/ecs';
import * as pulumi from '@pulumi/pulumi';

interface Options {
  ecsCluster: Cluster;
  fargateService: FargateService;
  resourceNamingKey: string;
}

export const setupAutoScaling = ({ ecsCluster, fargateService, resourceNamingKey }: Options) => {
  const ecsTarget = new aws.appautoscaling.Target(`${resourceNamingKey}-ecs-target`, {
    maxCapacity: 2,
    minCapacity: 1,
    resourceId: pulumi.interpolate`service/${ecsCluster.name}/${fargateService.service.name}`,
    scalableDimension: 'ecs:service:DesiredCount',
    serviceNamespace: 'ecs',
  });
  // Create a scheduled action to change the desired count of the Fargate service to 0 at 22 o'clock (UTC) every Weekday.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const shutdownFargateService = new aws.appautoscaling.ScheduledAction(`${resourceNamingKey}-shutdown-fargate`, {
    name: `${resourceNamingKey}-shutdown-fargate`,
    serviceNamespace: 'ecs',
    resourceId: ecsTarget.resourceId,
    scalableDimension: 'ecs:service:DesiredCount',
    scalableTargetAction: {
      minCapacity: 0,
      maxCapacity: 0,
    },
    schedule: 'cron(0 22 ? * MON-FRI *)',
  });

  // Create a scheduled action to change the desired count of the Fargate service to its normal size at 4 o'clock (UTC) every Weekday.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const bootupFargateService = new aws.appautoscaling.ScheduledAction(`${resourceNamingKey}-bootup-fargate`, {
    name: `${resourceNamingKey}-bootup-fargate`,
    serviceNamespace: 'ecs',
    resourceId: ecsTarget.resourceId,
    scalableDimension: 'ecs:service:DesiredCount',
    scalableTargetAction: {
      minCapacity: 1,
      maxCapacity: 2,
    },
    schedule: 'cron(0 4 ? * MON-FRI *)',
  });
};
