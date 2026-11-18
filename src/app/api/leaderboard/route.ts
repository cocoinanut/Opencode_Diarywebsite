import { NextRequest, NextResponse } from "next/server";
import { addLeaderboardEntry, readLeaderboard } from "@/features/draw/leaderboard";

export async function GET() {
  try {
    const leaderboard = await readLeaderboard();
    return NextResponse.json({ leaderboard });
  } catch (error) {
    console.error("Leaderboard GET error:", error);
    return NextResponse.json(
      { error: "排行榜读取失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const leaderboard = await addLeaderboardEntry(body);

    if (!leaderboard) {
      return NextResponse.json(
        { error: "排行榜提交参数无效" },
        { status: 400 }
      );
    }

    return NextResponse.json({ leaderboard });
  } catch (error) {
    console.error("Leaderboard POST error:", error);
    return NextResponse.json(
      { error: "排行榜保存失败" },
      { status: 500 }
    );
  }
}
