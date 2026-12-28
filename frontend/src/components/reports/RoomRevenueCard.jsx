import React from "react";
import { formatINRCompact } from "../../utils/format.js";

export default function RoomRevenueCard({ roomRev }) {
  if (!roomRev) return null;
  const colors = ["#1A73E8", "#3B82F6", "#60A5FA"];

  return (
    <div className="hf-card p-5">
      <div className="mb-4">
        <h2 className="text-[16px] font-semibold text-hf-text">Room Occupancy &amp; Revenue</h2>
        <p className="text-[12.5px] text-hf-secondary mt-0.5">
          Total Rooms: <strong>{roomRev.totalRooms}</strong> · Occupied:{" "}
          <strong>
            {roomRev.occupiedRooms} ({roomRev.occupancyPct}%)
          </strong>{" "}
          · Available: <strong>{roomRev.availableRooms}</strong>
        </p>
      </div>

      <div className="space-y-4">
        {(roomRev.breakdown || []).map((b, i) => (
          <div key={b.roomType}>
            <div className="flex items-center justify-between text-[13px] mb-1.5 gap-2">
              <span className="font-semibold text-hf-text">
                {b.roomType}{" "}
                <span className="font-normal text-[12px] text-hf-muted">
                  ({b.occupiedBeds}/{b.capacity} beds)
                </span>
              </span>
              <span className="flex items-center gap-3 tabular-nums">
                <span className="text-[12px] text-hf-secondary">{b.occupancyPct}%</span>
                <span className="font-semibold text-hf-text">
                  Revenue: {formatINRCompact(b.revenue)}
                </span>
              </span>
            </div>
            <div className="h-[7px] rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.min(100, b.occupancyPct)}%`, backgroundColor: colors[i % 3] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
