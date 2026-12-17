import Hero from "../components/Hero";
import Standard from "../components/Standard";
import Location from "../components/Location";
import Partners from "../components/Partners";
import Amenities from "../components/Amenities";
import Developer from "../components/Developer";
import Footer from "../components/Footer";
import PageControls from "../components/PageControls";
import Dialogs from "../components/Dialogs";
import Interactions from "../components/Interactions";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Standard />
        <Location />
        <Partners />
        <Amenities />
        <Developer />
      </main>
      <Footer />
      <PageControls />
      <Dialogs />
      <Interactions />
    </>
  );
}
