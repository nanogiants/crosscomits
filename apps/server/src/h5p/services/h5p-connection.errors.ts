export class H5PStorageError extends Error {
  constructor(
    message: string,
    public readonly cause?: Error,
  ) {
    super(message);
    this.name = 'H5PStorageError';
  }
}

export class H5PMongoConnectionError extends H5PStorageError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'H5PMongoConnectionError';
  }
}

export class H5PS3ConnectionError extends H5PStorageError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'H5PS3ConnectionError';
  }
}

export class H5PCacheConnectionError extends H5PStorageError {
  constructor(message: string, cause?: Error) {
    super(message, cause);
    this.name = 'H5PCacheConnectionError';
  }
}
