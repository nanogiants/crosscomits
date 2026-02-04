**CrossComITS Infrastructure**

**Introduction:**

This document provides essential information on managing the infrastructure using Pulumi. Pulumi is utilized to define and deploy the AWS resources required for the project. Before you begin, ensure that you have the AWS CLI installed and configured with appropriate credentials for accessing project resources.

**Getting Started:**

1. **AWS CLI Installation:**

   - Install the AWS CLI by following the instructions on the [official AWS CLI installation guide](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html).
   - Configure the AWS CLI with the necessary credentials using `aws configure`.

2. **Pulumi CLI Installation:**

   - Install the Pulumi CLI by following the instructions on the [official Pulumi installation guide](https://www.pulumi.com/docs/get-started/install/).
   - Verify the installation by running `pulumi version` in the terminal.
   - Create access token at [https://app.pulumi.com/account/tokens](https://app.pulumi.com/account/tokens)
   - Run `pulumi login` and enter token

3. **Managing Stacks:**

   - Navigate to the root directory of the project.
   - Utilize the provided scripts in the `nx` directory to manage stacks:

     - `nx run infrastructure:up:<stack>`: Deploys the infrastructure defined in the Pulumi stack.
     - `nx run infrastructure:destroy:<stack>`: Destroys the deployed infrastructure.
     - `nx run infrastructure:preview:<stack>`: Previews the changes to be made during the update.

     **Note:** These scripts serve as wrappers for the corresponding Pulumi CLI commands.

   - Understanding Pulumi CLI commands:
     - `pulumi up`: Deploys changes to the infrastructure.
     - `pulumi destroy`: Destroys the deployed infrastructure.
     - `pulumi preview`: Previews changes to be made during an update.

**Advanced Usage:**

1. **Navigating to App Folder:**

   - For additional Pulumi functionalities, navigate to the `apps/infrastructure` directory.

2. **Direct Pulumi CLI Usage:**

   - Within the `apps/infrastructure` directory, you can directly use the Pulumi CLI for more advanced operations.

   Example:

   ```bash
   cd apps/infrastructure
   pulumi stack ls  # List stacks
   pulumi config set aws:region eu-central-1  # Set AWS region
   pulumi preview  # Preview changes
   pulumi up       # Deploy changes
   ```

**Caution with `up` and `destroy` Scripts:**

- The `up` and `destroy` scripts can actively modify your infrastructure. Exercise great caution when executing these scripts, as they have the potential to make significant changes that may impact the stability of your environment.

**Pulumi Cloud Overview:**

To monitor the status and resources of the stacks, visit the [NanoGiants Pulumi Cloud](https://app.pulumi.com/nanogiantsgmbh/crosscom). Here, you can find a comprehensive overview of our stacks, their current status, and associated resources.

For any additional information or support, refer to the [official Pulumi documentation](https://www.pulumi.com/docs/).
