import { describe, expect, test, beforeEach } from "vitest";
import { MaxRectsPacker } from "../src/maxrects-packer";

function manualOccupied(packer) {
    let area = 0;
    for (const rect of packer.rects) area += rect.width * rect.height;
    return area;
}

function manualBinArea(packer) {
    let area = 0;
    for (const bin of packer.bins) area += bin.maxWidth * bin.maxHeight;
    return area;
}

describe("atlas metrics", () => {
    let packer;

    beforeEach(() => {
        packer = new MaxRectsPacker(100, 100, 0);
    });

    test("empty packer reports zero metrics", () => {
        expect(packer.count).toBe(0);
        expect(packer.occupiedArea()).toBe(0);
        expect(packer.binArea()).toBe(0);
        expect(packer.utilization()).toBe(0);
    });

    test("count matches the placed rectangle list", () => {
        packer.add(20, 30);
        packer.add(40, 10);
        packer.add(10, 10);
        expect(packer.count).toBe(packer.rects.length);
        expect(packer.count).toBe(3);
    });

    test("occupiedArea sums each placed rectangle's width * height", () => {
        packer.add(20, 30); // 600
        packer.add(40, 10); // 400
        packer.add(10, 10); // 100
        expect(packer.occupiedArea()).toBe(1100);
        expect(packer.occupiedArea()).toBe(manualOccupied(packer));
    });

    test("binArea sums each bin's capacity", () => {
        packer.add(20, 30);
        packer.add(40, 10);
        packer.add(10, 10);
        expect(packer.binArea()).toBe(manualBinArea(packer));
        expect(packer.binArea()).toBe(packer.bins.length * 100 * 100);
    });

    test("utilization is occupied over bin capacity", () => {
        packer.add(20, 30);
        packer.add(40, 10);
        packer.add(10, 10);
        expect(packer.utilization()).toBeCloseTo(
            packer.occupiedArea() / packer.binArea(),
            12
        );
        expect(packer.utilization()).toBeGreaterThan(0);
        expect(packer.utilization()).toBeLessThanOrEqual(1);
    });

    test("metrics stay consistent after repack", () => {
        packer.add(20, 30);
        packer.add(40, 10);
        packer.add(10, 10);
        const before = {
            count: packer.count,
            occupied: packer.occupiedArea(),
            capacity: packer.binArea()
        };
        packer.repack(true);
        expect(packer.count).toBe(before.count);
        expect(packer.occupiedArea()).toBeCloseTo(before.occupied, 12);
        expect(packer.binArea()).toBeCloseTo(before.capacity, 12);
    });
});
