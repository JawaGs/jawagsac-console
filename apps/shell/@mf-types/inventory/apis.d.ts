
    export type RemoteKeys = 'inventory/App' | 'inventory/Widget';
    type PackageType<T> = T extends 'inventory/Widget' ? typeof import('inventory/Widget') :T extends 'inventory/App' ? typeof import('inventory/App') :any;