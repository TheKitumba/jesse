type HugeiconsDefaultExport = import("@hugeicons/react-native").IconSvgElement;

declare module "@hugeicons/core-free-icons/dist/esm/*" {
    const icon: HugeiconsDefaultExport;
    export default icon;
}
