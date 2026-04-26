import { useEffect, useState } from "react";

const supabase: any = null;

type User = {
  id: string;
  name?: string;
  xp: number;
};

const dict = {
  en: {
    title: "Viral Engine",
    leaderboard: "Leaderboard",
    referral: "Your referral link"
  },
  ru: {
    title: "Вирусный движок",
    leaderboard: "Таблица лидеров",
    referral: "Твоя реферальная ссылка"
  }
};

export default function App() {
  const [lang, setLang] = useState<"en" | "ru">("ru");

  const [user] = useState<User | null>({ id: "demo", name: "Founder", xp: 120 });

  const [leaderboard, setLeaderboard] = useState<User[]>([
    { id: "1", name: "Alex", xp: 900 },
    { id: "2", name: "Maria", xp: 750 },
    { id: "3", name: "You", xp: 120 }
  ]);

  function getReferralLink(userId: string) {
    return `${window.location.origin}?ref=${userId}`;
  }

  async function registerReferral(referrerId: string, newUserId: string) {
    if (!supabase) return;

    await supabase.from("referrals").insert({
      referrer_id: referrerId,
      referred_id: newUserId
    });

    await supabase.rpc("add_xp", {
      uid: referrerId,
      value: 50
    });
  }

  function grantReward(userId: string, type: string, value: number) {
    if (type === "boost") {
      setLeaderboard((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, xp: u.xp + value } : u
        )
      );
    }
  }

  function checkGrowthMilestones(xp: number, userId: string) {
    if (xp >= 500) grantReward(userId, "boost", 100);
    if (xp >= 1000) grantReward(userId, "pro_unlock", 1);
  }

  useEffect(() => {
    if (user) checkGrowthMilestones(user.xp, user.id);
  }, [user]);

  console.assert(typeof getReferralLink === "function");
  console.assert(Array.isArray(leaderboard));

  const t = dict[lang];

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-yellow-500 text-2xl font-bold">
          {t.title}
        </h1>

        <button
          className="border border-yellow-500 px-3 py-1"
          onClick={() => setLang(lang === "en" ? "ru" : "en")}
        >
          {lang.toUpperCase()}
        </button>
      </div>

      <div className="border border-yellow-500 p-4 mt-4">
        <p className="text-gray-300">{t.referral}:</p>
        <p>{getReferralLink(user.id)}</p>
      </div>

      <div className="border border-yellow-500 p-4 mt-4">
        <h2 className="text-yellow-500">{t.leaderboard}</h2>

        {leaderboard
          .sort((a, b) => b.xp - a.xp)
          .map((u, i) => (
            <div key={u.id} className="flex justify-between">
              <span>
                #{i + 1} {u.name}
              </span>
              <span>{u.xp}</span>
            </div>
          ))}
      </div>
    </div>
  );
}
