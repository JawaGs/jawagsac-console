
    export type RemoteKeys = 'orders/App' | 'orders/Widget';
    type PackageType<T> = T extends 'orders/Widget' ? typeof import('orders/Widget') :T extends 'orders/App' ? typeof import('orders/App') :any;