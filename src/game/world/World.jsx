import React from "react";
import Terrain from "../map/Terrain.jsx";
import City from "../map/City.jsx";
import Landmarks from "../map/Landmarks.jsx";
import StreetLights from "../map/StreetLights.jsx";
import Vehicles from "../vehicles/Vehicles.jsx";
import Life from "../npc/Life.jsx";
import HillRegion from "../regions/HillRegion.jsx";
import Shops from "../shops/Shops.jsx";
import Beacon from "../missions/Beacon.jsx";
import { Buses, BusStand, Lifts } from "../transport/Transport.jsx";
import Atmosphere from "./Atmosphere.jsx";
import Detail from "../../gfx/detail/Detail.jsx";
import { useLevel } from "../../gfx/level";

export default function World({ region, season, night, quality, liftRef }) {
  const level = useLevel((s) => s.level);
  return <>
    <Atmosphere shadows={quality !== "Low"} />
    {region === "srinagar" ? <>
      <Terrain season={season} />
      <City season={season} quality={quality} night={night} />
      <Landmarks season={season} />
      <StreetLights night={night} />
      <Vehicles night={night} />
      <Buses />
      <Life quality={quality} night={night} />
      {level >= 1 && <Detail quality={quality} night={night} />}
    </> : <HillRegion key={region} region={region} season={season} />}
    {region === "gulmarg" && <Lifts riding={liftRef} />}
    <Shops key={region} region={region} />
    <BusStand region={region} />
    <Beacon />
  </>;
}
