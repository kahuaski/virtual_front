import { describe, expect, it } from "vitest";
import { buildLeveledHeatmap, resolveActivityLevel } from "./heatmap-levels";

describe("heatmap-levels", () => {
  it("clasifica correctamente los 5 niveles de actividad (0 a 4)", () => {
    expect(resolveActivityLevel(0)).toBe(0);
    expect(resolveActivityLevel(10)).toBe(1);
    expect(resolveActivityLevel(25)).toBe(2);
    expect(resolveActivityLevel(55)).toBe(3);
    expect(resolveActivityLevel(80)).toBe(4);
    expect(resolveActivityLevel(100)).toBe(4);
  });

  it("agrupa la matriz 7x24 en 7 días x 8 franjas por niveles y detecta el pico y día más fuerte", () => {
    const summary = buildLeveledHeatmap({
      from: "2026-12-01T00:00:00.000Z",
      to: "2026-12-23T00:00:00.000Z",
      timezoneOffsetMinutes: -300,
      totalVisits: 120,
      totalProductViews: 60,
      totalOrders: 9,
      peakDayOfWeek: 5,
      peakHour: 19,
      cells: [
        {
          dayOfWeek: 5,
          hour: 18,
          visits: 20,
          productViews: 10,
          ordersCount: 2,
          intensity: 60,
        },
        {
          dayOfWeek: 5,
          hour: 19,
          visits: 40,
          productViews: 22,
          ordersCount: 4,
          intensity: 100,
        },
        {
          dayOfWeek: 1,
          hour: 10,
          visits: 15,
          productViews: 6,
          ordersCount: 1,
          intensity: 30,
        },
      ],
    });

    expect(summary.rows).toHaveLength(7);
    expect(summary.volumeMetric).toBe("visits");
    expect(summary.rows[5].dayLabel).toBe("Vie");
    expect(summary.rows[5].totalVisits).toBe(60);
    expect(summary.rows[5].displayVolume).toBe(60);
    expect(summary.rows[5].slots).toHaveLength(8);

    const fridayEvening = summary.rows[5].slots[6];
    expect(fridayEvening.rangeLabel).toBe("18:00–21:00");
    expect(fridayEvening.visits).toBe(60);
    expect(fridayEvening.ordersCount).toBe(6);
    expect(fridayEvening.level).toBe(4);
    expect(fridayEvening.containsPeak).toBe(true);
    expect(fridayEvening.peakHourInSlot).toBe(19);

    expect(summary.peakLabel).toBe("Vie · 19:00");
    expect(summary.peakSlotKey).toBe("5-6");
    expect(summary.strongestDayLabel).toBe("Vie");
  });

  it("usa órdenes como volumen y calcula día más activo cuando aún no existen eventos de visita", () => {
    const summary = buildLeveledHeatmap({
      from: "2026-12-01T00:00:00.000Z",
      to: "2026-12-23T00:00:00.000Z",
      timezoneOffsetMinutes: -300,
      totalVisits: 0,
      totalProductViews: 0,
      totalOrders: 37,
      peakDayOfWeek: 2,
      peakHour: 6,
      cells: [
        {
          dayOfWeek: 2,
          hour: 6,
          visits: 0,
          productViews: 0,
          ordersCount: 18,
          intensity: 100,
        },
        {
          dayOfWeek: 1,
          hour: 15,
          visits: 0,
          productViews: 0,
          ordersCount: 7,
          intensity: 40,
        },
      ],
    });

    expect(summary.volumeMetric).toBe("orders");
    expect(summary.strongestDayLabel).toBe("Mar");
    expect(summary.rows[2].displayVolume).toBe(18);
    expect(summary.rows[2].daySharePercent).toBe(100);
    expect(summary.rows[1].displayVolume).toBe(7);
  });
});
