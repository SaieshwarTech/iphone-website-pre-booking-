import { Routes, Route } from 'react-router-dom';
import Navbar from "./components/Navbar.jsx"; // exact match with file
import Footer from "./components/Footer.jsx";
import Hero from "./components/Hero.jsx";
import Highlights from "./components/Highlights.jsx";
import Model from "./components/Model.jsx";
import Features from "./components/Features.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import Booking from './components/Booking.jsx';
import Status from './components/status.jsx';
import Admin from './components/admin.jsx';


const HomePage = () => (
  <>
    <Hero />
    <Highlights />
    <Model />
    <Features />
    <HowItWorks />
  </>
);

const App = () => {
  return (
    <main className="bg-black min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/status" element={<Status />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </div>
      
      <Footer />
    </main>
  );
};

export default App;
