import { useEffect, useState } from 'react';
import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { useSite } from '../context/SiteContext';
import { getFirestoreDb } from '../lib/firebase';

export type ReactionKey = 'mustWatch' | 'worthIt' | 'skip' | 'mindBlown';

type ReactionCounts = Record<ReactionKey, number>;

const REACTIONS: Array<{ key: ReactionKey; emoji: string; label: string }> = [
  { key: 'mustWatch', emoji: '🔥', label: 'Blockbuster' },
  { key: 'worthIt', emoji: '👍', label: 'Paisa Vasool' },
  { key: 'mindBlown', emoji: '🤯', label: 'Mind-Blown' },
  { key: 'skip', emoji: '⏭️', label: 'Skip' },
];

const EMPTY_COUNTS: ReactionCounts = {
  mustWatch: 0,
  worthIt: 0,
  skip: 0,
  mindBlown: 0,
};

function normalizeCounts(data?: Partial<ReactionCounts>): ReactionCounts {
  return {
    mustWatch: typeof data?.mustWatch === 'number' && data.mustWatch >= 0 ? data.mustWatch : 0,
    worthIt: typeof data?.worthIt === 'number' && data.worthIt >= 0 ? data.worthIt : 0,
    skip: typeof data?.skip === 'number' && data.skip >= 0 ? data.skip : 0,
    mindBlown: typeof data?.mindBlown === 'number' && data.mindBlown >= 0 ? data.mindBlown : 0,
  };
}

export function MovieReactions({ slug }: { slug: string }) {
  const { currentUser, openAuthPrompt } = useSite();
  const [counts, setCounts] = useState<ReactionCounts>(EMPTY_COUNTS);
  const [votedKey, setVotedKey] = useState<ReactionKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastActionAt, setLastActionAt] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const db = getFirestoreDb();
    if (!db) return;

    const statsRef = doc(db, 'cinema_stats', slug);
    const unsubscribe = onSnapshot(
      statsRef,
      (snap) => {
        if (snap.exists()) {
          setCounts(normalizeCounts(snap.data() as Partial<ReactionCounts>));
        } else {
          setCounts(EMPTY_COUNTS);
        }
      },
      () => {}
    );

    return () => unsubscribe();
  }, [slug]);

  useEffect(() => {
    const db = getFirestoreDb();
    if (!db || !currentUser) {
      setVotedKey(null);
      return;
    }

    let cancelled = false;
    const voteRef = doc(db, 'cinema_votes', `${slug}_${currentUser.uid}`);
    getDoc(voteRef)
      .then((snap) => {
        if (cancelled) return;
        if (snap.exists()) {
          const r = snap.data()?.reaction as ReactionKey | undefined;
          setVotedKey(r ?? null);
        } else {
          setVotedKey(null);
        }
      })
      .catch(() => {
        if (!cancelled) setVotedKey(null);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, currentUser]);

  const handleReact = async (key: ReactionKey) => {
    if (!currentUser) {
      openAuthPrompt('Sign in with Google to react to this guide (1 verified vote per user).');
      return;
    }

    const db = getFirestoreDb();
    if (!db || submitting) return;

    const now = Date.now();
    if (now - lastActionAt < 700) return;
    setLastActionAt(now);

    setSubmitting(true);
    setError(null);

    try {
      const nextVote = await runTransaction(db, async (tx) => {
        const voteRef = doc(db, 'cinema_votes', `${slug}_${currentUser.uid}`);
        const statsRef = doc(db, 'cinema_stats', slug);

        const [voteSnap, statsSnap] = await Promise.all([
          tx.get(voteRef),
          tx.get(statsRef),
        ]);

        const oldReaction = voteSnap.exists()
          ? (voteSnap.data()?.reaction as ReactionKey | undefined) ?? null
          : null;

        const baseCounts = statsSnap.exists()
          ? normalizeCounts(statsSnap.data() as Partial<ReactionCounts>)
          : { ...EMPTY_COUNTS };

        if (oldReaction === key) {
          tx.delete(voteRef);
          const nextCounts: ReactionCounts = {
            ...baseCounts,
            [key]: Math.max(0, baseCounts[key] - 1),
          };
          tx.set(statsRef, nextCounts);
          return null;
        }

        tx.set(voteRef, {
          uid: currentUser.uid,
          slug,
          reaction: key,
          updatedAt: serverTimestamp(),
        });

        const nextCounts: ReactionCounts = { ...baseCounts };
        if (oldReaction) {
          nextCounts[oldReaction] = Math.max(0, nextCounts[oldReaction] - 1);
        }
        nextCounts[key] = nextCounts[key] + 1;
        tx.set(statsRef, nextCounts);

        return key;
      });

      setVotedKey(nextVote);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'permission-denied') {
        setError('Vote could not be saved (Firestore permissions not yet deployed).');
      } else {
        setError(err instanceof Error ? err.message : 'Could not save reaction.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Audience pulse reactions"
      className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
            Audience Pulse
          </h2>
          {votedKey && (
            <span className="text-[11px] font-medium text-slate-500">
              · Vote saved (tap again to switch or remove)
            </span>
          )}
        </div>

        {!currentUser && (
          <button
            type="button"
            onClick={() =>
              openAuthPrompt('Sign in with Google to react to this guide (1 verified vote per user).')
            }
            className="text-xs font-bold text-[#3730A3] hover:text-[#312E81] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3] rounded"
          >
            Sign in with Google
          </button>
        )}
      </div>

      {error && (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {REACTIONS.map((item) => {
          const isSelected = votedKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              disabled={submitting}
              onClick={() => handleReact(item.key)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 min-h-[40px] text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3] disabled:opacity-60 ${
                isSelected
                  ? 'border-[#3730A3] bg-indigo-50 text-[#3730A3]'
                  : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
              }`}
            >
              <span aria-hidden="true">{item.emoji}</span>
              <span>{item.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono-tabular tabular-nums text-[11px] font-extrabold ${
                  isSelected ? 'bg-[#3730A3]/10 text-[#3730A3]' : 'bg-white text-slate-600'
                }`}
              >
                {counts[item.key]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
