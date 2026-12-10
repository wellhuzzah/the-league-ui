import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAwards } from '../api/seasons'
import PlayerName from './PlayerName'
import TeamChip, { NflTeamCredit } from './TeamChip'
import AdjMark from './AdjMark'
import { gameTagSuffix } from '../utils/gameType'

const fmt = (n) =>
    Number(n).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const luckText = (l) => `${l > 0 ? '+' : ''}${l.toFixed(2)}`      // as the Bullshit Index table
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`
const cx = (...names) => names.filter(Boolean).join(' ')

const Owner = ({ id, name }) => <Link className="ow" to={`/teams/${id}`}>{name}</Link>

// One award: what it is, the number, who won it, then what happened
function Award({ title, value, who, detail, tone }) {
    return (
        <div className={cx('stat-stamp rw-award', tone)}>
            <div className="lbl">{title}</div>
            <div className="val">{value ?? '—'}</div>
            {who && <div className="cap who">{who}</div>}
            {detail && <div className="cap">{detail}</div>}
        </div>
    )
}

// A single-game award; value defaults to the team's score
function GameAward({ title, g, value }) {
    if (!g) return <Award title={title} />
    const verb = g.result === 'W' ? 'beat' : g.result === 'L' ? 'lost to' : 'tied'
    return (
        <Award
            title={title}
            value={value ?? <>{fmt(g.score)}<AdjMark adj={g.adjustment} /></>}
            who={<><Owner id={g.team_id} name={g.owner} /> · WK {g.week}{gameTagSuffix(g)}</>}
            detail={<>
                {verb} <Owner id={g.opp_id} name={g.opponent} />{' '}
                {fmt(g.score)}<AdjMark adj={g.adjustment} />–{fmt(g.opp_score)}<AdjMark adj={g.opp_adjustment} />
            </>}
        />
    )
}

function LuckAward({ title, l, tone }) {
    if (!l) return <Award title={title} />
    return (
        <Award
            title={title}
            tone={tone}
            value={luckText(l.luck)}
            who={<Owner id={l.team_id} name={l.owner} />}
            detail={`${plural(l.actual_wins, 'win', 'wins')}, ${l.expected_wins.toFixed(2)} expected`}
        />
    )
}

const Player = ({ p }) => (
    <><PlayerName id={p.espn_player_id} name={p.player_name} /><TeamChip abbrev={p.nfl_team} name={p.nfl_team_name} variant="text" title="NFL team" /></>
)

function PlayerAward({ title, p, points, detail }) {
    if (!p) return <Award title={title} />
    return <Award title={title} value={fmt(points)} who={<Player p={p} />} detail={detail} />
}

const pickup = (w) => w.type === 'WAIVER' ? `$${w.bid_amount ?? 0} waiver claim` : 'free agent'

// The Season page's Awards tab: the best and worst of a season (rules: app/routers/awards.py)
export default function SeasonAwards({ season }) {
    const [result, setResult] = useState(null)      // { season, data } | { season, failed: true }

    useEffect(() => {
        let live = true
        getAwards(season).then(
            data => { if (live) setResult({ season, data }) },
            ()   => { if (live) setResult({ season, failed: true }) },
        )
        return () => { live = false }
    }, [season])

    if (result?.season !== season) return <div className="rw-loading">Loading...</div>
    if (result.failed) return <p className="rw-note" style={{ color: 'var(--loss)' }}>Couldn&rsquo;t load the awards. Try again.</p>
    const { awards: a, in_progress: inProgress, through_week: throughWeek, has_box_scores: hasBox } = result.data
    const blowout = a.blowout && fmt(a.blowout.score - a.blowout.opp_score)
    const closest = a.closest && fmt(a.closest.score - a.closest.opp_score)

    return (
        <>
            <div className="rw-block rw-fill">
                <h2 className="rw-label">Games</h2>
                <p className="rw-note">
                    {inProgress && <>In progress · through week {throughWeek}, so any of these can still change. </>}
                    Toilet bowl games don&rsquo;t count, as on the Records page, so high and low score can
                    differ from the stamps above, which count every game. Ties not included. This isn&rsquo;t soccer.
                </p>
                <div className="rw-awards">
                    <GameAward title="High Score" g={a.high_score} />
                    <GameAward title="Low Score" g={a.low_score} />
                    <GameAward title="Biggest Blowout" g={a.blowout} value={blowout} />
                    <GameAward title="Closest Game" g={a.closest} value={closest} />
                    <GameAward title="Heartbreaker" g={a.heartbreaker} />
                    <GameAward title="Ugly Win" g={a.ugly_win} />
                </div>
            </div>

            <div className="rw-block rw-fill">
                <h2 className="rw-label">Luck</h2>
                <p className="rw-note">From the Bullshit Index: actual wins minus the wins a team&rsquo;s weekly scores deserved.</p>
                <div className="rw-awards two">
                    <LuckAward title="Luckiest" l={a.luckiest} tone="plus" />
                    <LuckAward title="Most Bullshit" l={a.most_bullshit} tone="minus" />
                </div>
            </div>

            {!hasBox ? (
                <div className="rw-block rw-fill">
                    <h2 className="rw-label">Players and Lineups</h2>
                    <p className="rw-note">Player and lineup awards start in 2018, the first season with box scores.</p>
                </div>
            ) : (
                <>
                    <div className="rw-block rw-fill">
                        <h2 className="rw-label">Players</h2>
                        <p className="rw-note">
                            Regular-season points. MVP and waiver-wire MVP count points in the starting lineup;
                            the draft awards count points on any roster and leave out keepers, kickers and D/STs.
                            Steals come from round 6 on, busts from round 1.
                        </p>
                        <div className="rw-awards two">
                            <PlayerAward
                                title="MVP" p={a.mvp} points={a.mvp?.total_points}
                                detail={a.mvp && <>{a.mvp.position} · started for <Owner id={a.mvp.team_id} name={a.mvp.owner} /></>}
                            />
                            <PlayerAward
                                title="Waiver-Wire MVP" p={a.waiver_mvp} points={a.waiver_mvp?.points}
                                detail={a.waiver_mvp && <>
                                    <Owner id={a.waiver_mvp.team_id} name={a.waiver_mvp.owner} />, {pickup(a.waiver_mvp)} WK {a.waiver_mvp.week} · {plural(a.waiver_mvp.starts, 'start', 'starts')}
                                </>}
                            />
                            <PlayerAward
                                title="Draft Steal" p={a.draft_steal} points={a.draft_steal?.points}
                                detail={a.draft_steal && <>
                                    {a.draft_steal.position} · RD {a.draft_steal.round_num}, #{a.draft_steal.overall_pick} by <Owner id={a.draft_steal.team_id} name={a.draft_steal.owner} />
                                </>}
                            />
                            <PlayerAward
                                title="Draft Bust" p={a.draft_bust} points={a.draft_bust?.points}
                                detail={a.draft_bust && <>
                                    {a.draft_bust.position} · RD {a.draft_bust.round_num}, #{a.draft_bust.overall_pick} by <Owner id={a.draft_bust.team_id} name={a.draft_bust.owner} />
                                </>}
                            />
                        </div>
                        <NflTeamCredit />
                    </div>

                    <div className="rw-block rw-fill">
                        <h2 className="rw-label">Lineups</h2>
                        <p className="rw-note">
                            Regular season. The best possible lineup takes the roster&rsquo;s top QB, 2 RB, 2 WR, TE, D/ST
                            and K, plus the best RB, WR or TE left at flex. Players on IR don&rsquo;t count.
                        </p>
                        <div className="rw-awards">
                            <Award
                                title="Benchwarmer"
                                value={a.benchwarmer && fmt(a.benchwarmer.bench_points)}
                                who={a.benchwarmer && <Owner id={a.benchwarmer.team_id} name={a.benchwarmer.owner} />}
                                detail={a.benchwarmer && `left on the bench · ${a.benchwarmer.flips ? plural(a.benchwarmer.flips, 'loss', 'losses') : 'no losses'} it would have won`}
                            />
                            <Award
                                title="Sharpest Lineups"
                                value={a.sharpest && `${(a.sharpest.efficiency * 100).toFixed(1)}%`}
                                who={a.sharpest && <Owner id={a.sharpest.team_id} name={a.sharpest.owner} />}
                                detail={a.sharpest && `of the best possible points started · ${fmt(a.sharpest.bench_points)} left on the bench`}
                            />
                            <Award
                                title="Coulda Won"
                                value={a.coulda_won && fmt(a.coulda_won.bench_points)}
                                who={a.coulda_won && <><Owner id={a.coulda_won.team_id} name={a.coulda_won.owner} /> · WK {a.coulda_won.week}</>}
                                detail={a.coulda_won && <>
                                    left on the bench in a {fmt(a.coulda_won.lost_by)}-point loss to <Owner id={a.coulda_won.opp_id} name={a.coulda_won.opponent} />
                                </>}
                            />
                        </div>
                    </div>
                </>
            )}
        </>
    )
}
