import { SiteHeader } from '@/components/chrome/SiteHeader';
import { SiteFooter } from '@/components/chrome/SiteFooter';
import { Arrival } from '@/chapters/Arrival';
import { FormSpace } from '@/chapters/FormSpace';
import { BeyondWalls } from '@/chapters/BeyondWalls';
import { ArtOfLight } from '@/chapters/ArtOfLight';
import { CraftedDetails } from '@/chapters/CraftedDetails';
import { ExploreAether } from '@/chapters/ExploreAether';
import { PrivateViewing } from '@/chapters/PrivateViewing';
import { MotionRuntime } from '@/components/chrome/MotionRuntime';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { Preloader } from '@/components/motion/Preloader';
import { Cursor } from '@/components/motion/Cursor';
import { TextReveals } from '@/components/motion/TextReveals';
import { Marquee } from '@/components/motion/Marquee';
import { Manifesto } from '@/chapters/Manifesto';
import { Filmstrip } from '@/components/motion/Filmstrip';
import { ScrollEffects } from '@/components/motion/ScrollEffects';
import { HorizonThread } from '@/components/motion/HorizonThread';
import { SceneHUD } from '@/components/motion/SceneHUD';
import { Letterbox } from '@/components/motion/Letterbox';
import { Lens } from '@/components/motion/Lens';

export default function Home() {
  return (
    <>
      <Preloader />
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Arrival />
        <FormSpace />
        <Marquee items={['Vesper Lake Residence', 'Thirty metres of limestone', 'Beyond Living', 'One line between rock and lake']} />
        <Manifesto />
        <BeyondWalls />
        <ArtOfLight />
        <Filmstrip />
        <CraftedDetails />
        <Marquee tone="paper" reverse items={['Stone', 'Timber', 'Water', 'Light', 'Horizon']} />
        <ExploreAether />
        <PrivateViewing />
      </main>
      <SiteFooter />
      <MotionRuntime />
      <SmoothScroll />
      <TextReveals />
      <ScrollEffects />
      <Lens />
      <HorizonThread />
      <SceneHUD />
      <Letterbox />
      <Cursor />
    </>
  );
}
