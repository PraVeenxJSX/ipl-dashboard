import {Component} from 'react'
import Loader from 'react-loader-spinner'
import {PieChart, Pie, Cell, Legend, Tooltip} from 'recharts'

import LatestMatch from '../LatestMatch'
import MatchCard from '../MatchCard'

import './index.css'

const teamBackgroundColors = {
  RCB: 'rcb',
  KKR: 'kkr',
  KXP: 'kxp',
  CSK: 'csk',
  RR: 'rr',
  MI: 'mi',
  SH: 'sh',
  DC: 'dc',
}

class TeamMatches extends Component {
  state = {
    teamBannerUrl: '',
    latestMatchDetails: {},
    recentMatches: [],
    isLoading: true,
  }

  componentDidMount() {
    this.getTeamMatches()
  }

  getTeamMatches = async () => {
    const {match} = this.props
    const {id} = match.params

    const response = await fetch(`https://apis.ccbp.in/ipl/${id}`)
    const data = await response.json()

    const latestMatch = {
      umpires: data.latest_match_details.umpires,
      result: data.latest_match_details.result,
      manOfTheMatch: data.latest_match_details.man_of_the_match,
      id: data.latest_match_details.id,
      date: data.latest_match_details.date,
      venue: data.latest_match_details.venue,
      competingTeam: data.latest_match_details.competing_team,
      competingTeamLogo: data.latest_match_details.competing_team_logo,
      firstInnings: data.latest_match_details.first_innings,
      secondInnings: data.latest_match_details.second_innings,
      matchStatus: data.latest_match_details.match_status,
    }

    const recentMatches = data.recent_matches.map(matchItem => ({
      umpires: matchItem.umpires,
      result: matchItem.result,
      manOfTheMatch: matchItem.man_of_the_match,
      id: matchItem.id,
      date: matchItem.date,
      venue: matchItem.venue,
      competingTeam: matchItem.competing_team,
      competingTeamLogo: matchItem.competing_team_logo,
      firstInnings: matchItem.first_innings,
      secondInnings: matchItem.second_innings,
      matchStatus: matchItem.match_status,
    }))

    this.setState({
      teamBannerUrl: data.team_banner_url,
      latestMatchDetails: latestMatch,
      recentMatches,
      isLoading: false,
    })
  }

  onClickBackButton = () => {
    const {history} = this.props
    history.push('/')
  }

  getMatchStats = () => {
    const {recentMatches, latestMatchDetails} = this.state
    const allMatches = [...recentMatches, latestMatchDetails]

    let wonCount = 0
    let lostCount = 0
    let drawnCount = 0

    allMatches.forEach(eachMatch => {
      const status = eachMatch.matchStatus

      if (status === 'Won') {
        wonCount += 1
      } else if (status === 'Lost') {
        lostCount += 1
      } else if (status === 'Drawn') {
        drawnCount += 1
      }
    })

    return [
      {name: 'Won', value: wonCount},
      {name: 'Lost', value: lostCount},
      {name: 'Drawn', value: drawnCount},
    ]
  }

  render() {
    const {
      teamBannerUrl,
      latestMatchDetails,
      recentMatches,
      isLoading,
    } = this.state

    const {match} = this.props
    const {id} = match.params

    const bgClass = teamBackgroundColors[id]
    const pieChartColors = ['#22c55e', '#ef4444', '#eab308']
    const statsData = this.getMatchStats()

    return (
      <div className={`team-matches-container ${bgClass}`}>
        {isLoading ? (
          <div data-testid="loader">
            <Loader type="Oval" color="#ffffff" height={50} width={50} />
          </div>
        ) : (
          <div className="team-data-container">
            <button
              type="button"
              className="back-button"
              onClick={this.onClickBackButton}
            >
              Back
            </button>

            <img
              src={teamBannerUrl}
              alt="team banner"
              className="team-banner"
            />

            <p className="latest-heading">Latest Matches</p>

            <LatestMatch latestMatchDetails={latestMatchDetails} />

            <ul className="recent-matches-list">
              {recentMatches.map(eachMatch => (
                <MatchCard key={eachMatch.id} matchDetails={eachMatch} />
              ))}
            </ul>

            <div className="chart-container">
              <h1 className="chart-heading">Match Statistics</h1>
              <PieChart width={400} height={300}>
                <Pie
                  cx="50%"
                  cy="50%"
                  data={statsData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {statsData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={pieChartColors[index % pieChartColors.length]}
                    />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </div>
          </div>
        )}
      </div>
    )
  }
}

export default TeamMatches
