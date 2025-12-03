
type TGroup<T extends Record<string | number, any>> = [T | null, Map<any, TGroup<T>>];
type TGroupReduceFn<ItemGroup, Item, K> = (accumulate: ItemGroup | null, item: Item, groupKeys: K[]) => ItemGroup;

export class Grouper<
    Key extends string = string,
    Item extends Record<string | number, any> = Record<string, any>,
    ItemGroup extends Record<string | number, any> = Item,
> {
    private groupKeys: Key[];
    private rootGroup: TGroup<ItemGroup> = [null, new Map()];
    private reduce: TGroupReduceFn<ItemGroup, Item, Key> | null;

    constructor(groupKeys: Key[] = [], reduce: TGroupReduceFn<ItemGroup, Item, Key> | null = null) {
        this.groupKeys = groupKeys;
        this.reduce = reduce;
    }

    aggregate(item: Item) {
        const {
            groupKeys,
            reduce,
        } = this;
        const groupKeysLenth = groupKeys.length;

        base(this.rootGroup, 0);

        function base(group: TGroup<ItemGroup>, groupIndex: number) {
            if (reduce) {
                group[0] = reduce(group[0], item, groupKeys.slice(0, groupIndex));
            }

            if (groupIndex >= groupKeysLenth) {
                return;
            }

            const id = item[groupKeys[groupIndex]];

            if (!id) {
                return;
            }

            let child = group[1].get(id);

            if (!child) {
                child = [null, new Map()];
                group[1].set(id, child);
            }

            base(child, groupIndex + 1);
        }
    }

    getData(): {
        aggregated: ItemGroup | null,
        groups: Record<Key, ItemGroup[]>,
    } {
        const {
            rootGroup,
            groupKeys,
        } = this;
        const groupKeysLenth = groupKeys.length;
        const groups = {} as Record<Key, ItemGroup[]>;

        for (const key of groupKeys) {
            groups[key] = [];
        }

        base(this.rootGroup, 0);

        return {
            aggregated: rootGroup[0],
            groups,
        };

        function base(group: TGroup<ItemGroup>, groupIndex: number) {
            if (groupIndex >= groupKeysLenth) {
                return;
            }
            const key = groupKeys[groupIndex];
            const output = groups[key];
            for (const [_id, childGroup] of group[1]) {
                childGroup[0] && output.push(childGroup[0]);
                base(childGroup, groupIndex + 1);
            }
        }
    }
}
