import client, { toArray } from './client'

export const getSeasons = () =>
    client.get('/seasons/').then(toArray)

// { standings, weekly_scores, luck, top_scorer } for one season
export const getSeason = (year) =>
    client.get(`/seasons/${year}`).then(r => r.data)

// The winners bracket: { mode: 'none' | 'too_soon' | 'projected' | 'playoffs', through_week,
// from_week, playoff_teams, first_week, rounds: [{ week, name, games: [{ slots }] }] }
export const getBracket = (year) =>
    client.get(`/seasons/${year}/bracket`).then(r => r.data)

// The Awards tab: { season, in_progress, through_week, has_box_scores, awards: { high_score, low_score,
// blowout, closest, heartbreaker, ugly_win, luckiest, most_bullshit, mvp, waiver_mvp, draft_steal,
// draft_bust, benchwarmer, sharpest, coulda_won } }, each null when the season has no data for it
export const getAwards = (year) =>
    client.get(`/seasons/${year}/awards`).then(r => r.data)
