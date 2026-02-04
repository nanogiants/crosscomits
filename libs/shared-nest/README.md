# shared-nest

This library contains shared nestjs functionalities.  
It is not meant to be a buildable library, but instead can be imported in other projects of this monorepo.

## Swagger

In order to have the nestjs apps controller automatically infer the swagger docs you need to include the folloding to the build step of your nest application:

```json
 "tsPlugins": [
          {
            "name": "@nestjs/swagger/plugin",
            "options": {
              "dtoFileNameSuffix": [".entity.ts", ".dto.ts"],
              "controllerFileNameSuffix": [".controller.ts"],
              "classValidatorShim": true,
              "dtoKeyOfComment": "description",
              "controllerKeyOfComment": "description",
              "introspectComments": true
            }
          }
 ]
```
