// In this file, all Page components from 'src/pages` are auto-imported. Nested
// directories are supported, and should be uppercase. Each subdirectory will be
// prepended onto the component name.
//
// Examples:
//
// 'src/pages/HomePage/HomePage.js'         -> HomePage
// 'src/pages/Admin/BooksPage/BooksPage.js' -> AdminBooksPage

import { PrivateSet, Route, Router, Set } from '@redwoodjs/router'

import AdminLayout from 'src/layouts/AdminLayout/AdminLayout'

import { useAuth } from './auth'

const Routes = () => {
  return (
    <Router useAuth={useAuth}>
      <Route path="/" page={LoginPage} name="home" />
      <Route path="/login" page={LoginPage} name="login" />
      <Route path="/signup" page={SignupPage} name="signup" />
      <Route path="/forgot-password" page={ForgotPasswordPage} name="forgotPassword" />
      <Route path="/reset-password" page={ResetPasswordPage} name="resetPassword" />
      <PrivateSet unauthenticated="login">
        <Route path="/dashboard" page={PlayerDashboardPage} name="playerDashboard" />
        <Route path="/dashboard/character-creator" page={CharacterCreatorPage} name="characterCreator" />
        <Route path="/lobbies" page={PlayerDashboardPage} name="playerLobbies" />
      </PrivateSet>
      <Set wrap={AdminLayout}>
        <PrivateSet unauthenticated="login" roles="admin">
          <Route path="/admin/game-master/{sessionCode}" page={GameMasterPage} name="gameMaster" />
          <Route path="/admin/campaign-builder/{campaignId}" page={AdminCampaignBuilderPage} name="adminCampaignBuilder" />
          <Route path="/admin" page={AdminDashboardPage} name="adminDashboard" />
        </PrivateSet>
      </Set>
      <Route path="/play/{sessionCode}" page={PlayerLobbyPage} name="playerLobby" />
      <Route notfound page={NotFoundPage} />
    </Router>
  )
}

export default Routes
