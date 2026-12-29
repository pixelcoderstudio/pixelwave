import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { LocalDataProvider } from './context/LocalData'
import { Navbar } from './components/Navigation'
import { Footer } from './components/Footer'
import { NotFound, ScrollToTop } from './components/UI'
import Home from './pages/Home'
import { About, ClientStories, Process, Team, TeamMember } from './pages/Studio'
import { Services, ServiceDetail } from './pages/Services'
import { Work, CaseStudy } from './pages/Work'
import { FAQ } from './pages/FAQ'
import { Experiments, ExperimentDetail } from './pages/Experiments'
import { Journal, ArticleDetail } from './pages/Journal'
import { Careers, JobDetail } from './pages/Careers'
import { Contact } from './pages/Contact'
import { ProjectWizard } from './pages/ProjectWizard'
import { Playground } from './pages/Playground'

function StudioRoutes() {
  const { pathname } = useLocation()
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Routes key={pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/process" element={<Process />} />
        <Route path="/team" element={<Team />} />
        <Route path="/team/:slug" element={<TeamMember />} />
        <Route path="/client-stories" element={<ClientStories />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:slug" element={<ServiceDetail />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<CaseStudy />} />
        <Route path="/experiments" element={<Experiments />} />
        <Route path="/experiments/:slug" element={<ExperimentDetail />} />
        <Route path="/playground" element={<Playground />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:slug" element={<ArticleDetail />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/careers/:slug" element={<JobDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/start-a-project" element={<ProjectWizard />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <LocalDataProvider>
        <StudioRoutes />
      </LocalDataProvider>
    </BrowserRouter>
  )
}
