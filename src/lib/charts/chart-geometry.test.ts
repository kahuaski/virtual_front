import { describe, expect, it } from "vitest";
import {
  buildDailySeries,
  buildSmoothAreaPath,
  buildSmoothLinePath,
  buildSparklineBars,
  buildYAxisTicks,
  computeDonutArcs,
  computePeriodDelta,
} from "./chart-geometry";

describe("chart-geometry", () => {
  it("rellena días faltantes en buildDailySeries preservando métricas existentes", () => {
    const from = new Date("2026-12-04T00:00:00.000Z");
    const series = buildDailySeries(from, 3, [
      {
        bucket: "2026-12-05",
        productId: null,
        productName: null,
        unitsSold: 4,
        grossRevenue: "160.00",
        discounts: "10.00",
        netRevenue: "150.00",
        ordersCount: 2,
        returnedUnits: 0,
        returnedAmount: "0.00",
      },
    ]);

    expect(series).toHaveLength(3);
    expect(series[0].isoDate).toBe("2026-12-04");
    expect(series[0].netRevenue).toBe(0);
    expect(series[1].isoDate).toBe("2026-12-05");
    expect(series[1].netRevenue).toBe(150);
    expect(series[1].averageTicket).toBe(75);
    expect(series[2].isoDate).toBe("2026-12-06");
    expect(series[2].ordersCount).toBe(0);
  });

  it("calcula variación porcentual positiva, negativa y cero", () => {
    expect(computePeriodDelta(1284, 1140)).toEqual({
      percent: 12.6,
      direction: "up",
      formatted: "12.6%",
    });
    expect(computePeriodDelta(71.33, 81.4)).toEqual({
      percent: -12.4,
      direction: "down",
      formatted: "12.4%",
    });
    expect(computePeriodDelta(100, 0)).toEqual({
      percent: 100,
      direction: "up",
      formatted: "100%",
    });
    expect(computePeriodDelta(100, null).percent).toBeNull();
  });

  it("genera ticks limpios del eje Y y paths SVG suaves sin salirse del plano", () => {
    const ticks = buildYAxisTicks(220, 3);
    expect(ticks).toEqual([0, 100, 200, 300]);

    const points = [
      { x: 50, y: 120 },
      { x: 150, y: 80 },
      { x: 250, y: 100 },
    ];
    const line = buildSmoothLinePath(points, 180, 20);
    const area = buildSmoothAreaPath(points, 180, 20);

    expect(line).toMatch(/^M 50\.0 120\.0 C /);
    expect(area).toContain("L 250.0 180.0 L 50.0 180.0 Z");
  });

  it("comprime barras de sparkline y calcula arcos de dona proporcionales", () => {
    const bars = buildSparklineBars([10, 20, 30, 40, 50, 60, 70], 7);
    expect(bars).toHaveLength(7);
    expect(bars[6].heightPercent).toBe(100);

    const arcs = computeDonutArcs(
      [
        { id: "ig", label: "Instagram", value: 60, color: "#a1d94e" },
        { id: "tt", label: "TikTok", value: 40, color: "#3f6212" },
      ],
      40,
    );
    expect(arcs).toHaveLength(2);
    expect(arcs[0].sharePercent).toBe(60);
    expect(arcs[1].sharePercent).toBe(40);
  });
});
