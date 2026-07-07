import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls, OrthographicCamera } from '@react-three/drei';
import { ArrowLeft, LogOut, Lock, Users } from 'lucide-react';
import './CabinDashboard.css';

interface CabinDashboardProps {
  userName?: string;
  onBackToOffice: () => void;
  onPunchOut: () => void;
}

function RoomCard({
  title,
  status,
  people,
  button,
}: {
  title: string;
  status: string;
  people: string[];
  button: string;
}) {
  return (
    <div className="room-card">
      <h3>{title}</h3>
      <p>
        <Lock size={11} />
        {status}
      </p>

      <div className="room-avatars">
        {people.map((person) => (
          <span key={person}>{person}</span>
        ))}
      </div>

      <button>{button}</button>
    </div>
  );
}

function Box({
  position,
  scale,
  color,
}: {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <boxGeometry />
      <meshStandardMaterial color={color} roughness={0.72} metalness={0.04} />
    </mesh>
  );
}

function Desk({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Box position={[0, 0.55, 0]} scale={[2.4, 0.18, 0.8]} color="#c8a27c" />
      <Box position={[-0.95, 0.25, -0.28]} scale={[0.12, 0.55, 0.12]} color="#8f684a" />
      <Box position={[0.95, 0.25, -0.28]} scale={[0.12, 0.55, 0.12]} color="#8f684a" />
      <Box position={[-0.95, 0.25, 0.28]} scale={[0.12, 0.55, 0.12]} color="#8f684a" />
      <Box position={[0.95, 0.25, 0.28]} scale={[0.12, 0.55, 0.12]} color="#8f684a" />
      <Box position={[0, 0.9, -0.22]} scale={[0.8, 0.5, 0.08]} color="#20242c" />
      <Box position={[0, 0.72, 0.22]} scale={[0.9, 0.05, 0.18]} color="#f2f4f7" />
      <Box position={[0, 0.22, 0.9]} scale={[0.8, 0.22, 0.55]} color="#d8dde5" />
    </group>
  );
}

function Plant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Box position={[0, 0.18, 0]} scale={[0.28, 0.35, 0.28]} color="#9a6d4b" />
      <Box position={[0, 0.55, 0]} scale={[0.42, 0.42, 0.42]} color="#66b77a" />
    </group>
  );
}

function Avatar({ position, label, status = 'green' }: { position: [number, number, number]; label: string; status?: 'green' | 'red' | 'gold' }) {
  const color = status === 'green' ? '#2fd36b' : status === 'red' ? '#ff5f57' : '#ff9f0a';

  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshStandardMaterial color="#f1c6a8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <Html position={[0, 0.92, 0]} center transform>
        <div className={`avatar-tag ${status}`}>{label}</div>
      </Html>
    </group>
  );
}

function RoomName({ position, title }: { position: [number, number, number]; title: string }) {
  return (
    <Html position={position} center transform>
      <div className="floor-label">{title}</div>
    </Html>
  );
}

function Room({
  position,
  size,
  name,
  tint = '#f7f8fa',
}: {
  position: [number, number, number];
  size: [number, number];
  name: string;
  tint?: string;
}) {
  const [w, d] = size;

  return (
    <group position={position}>
      <Box position={[0, 0.03, 0]} scale={[w, 0.06, d]} color={tint} />
      <Box position={[0, 0.45, -d / 2]} scale={[w, 0.9, 0.08]} color="#eef1f5" />
      <Box position={[-w / 2, 0.45, 0]} scale={[0.08, 0.9, d]} color="#eef1f5" />
      <Box position={[w / 2, 0.45, 0]} scale={[0.08, 0.9, d]} color="#eef1f5" />
      <RoomName position={[0, 0.12, 0]} title={name} />
    </group>
  );
}

function SmallDesk({ position, rotate = 0 }: { position: [number, number, number]; rotate?: number }) {
  return (
    <group position={position} rotation={[0, rotate, 0]}>
      <Box position={[0, 0.28, 0]} scale={[0.9, 0.12, 0.45]} color="#d8dde5" />
      <Box position={[0, 0.5, -0.12]} scale={[0.38, 0.28, 0.05]} color="#222833" />
      <Box position={[0, 0.12, 0.48]} scale={[0.32, 0.22, 0.28]} color="#c7ced8" />
    </group>
  );
}

function WorkBench({ position, desks = 4 }: { position: [number, number, number]; desks?: number }) {
  return (
    <group position={position}>
      <Box position={[0, 0.28, 0]} scale={[2.6, 0.12, 0.58]} color="#e4e8ef" />
      {Array.from({ length: desks }).map((_, index) => (
        <Box
          key={index}
          position={[-1 + index * 0.65, 0.52, -0.15]}
          scale={[0.34, 0.22, 0.04]}
          color="#252a34"
        />
      ))}
      {Array.from({ length: desks }).map((_, index) => (
        <Box
          key={`chair-${index}`}
          position={[-1 + index * 0.65, 0.12, 0.48]}
          scale={[0.28, 0.2, 0.24]}
          color="#c9d0da"
        />
      ))}
    </group>
  );
}

function OfficeMap() {
  return (
    <group rotation={[0, -0.55, 0]}>
      <Box position={[0, -0.05, 0]} scale={[18, 0.1, 12]} color="#f2f4f7" />

      <Box position={[0, 0.55, -6]} scale={[18, 1.1, 0.12]} color="#f9fafb" />
      <Box position={[0, 0.55, 6]} scale={[18, 1.1, 0.12]} color="#f9fafb" />
      <Box position={[-9, 0.55, 0]} scale={[0.12, 1.1, 12]} color="#f9fafb" />
      <Box position={[9, 0.55, 0]} scale={[0.12, 1.1, 12]} color="#f9fafb" />

      <Room position={[0, 0, -4.25]} size={[5.2, 2.7]} name="Audit / Manager Room" tint="#ffffff" />
      <Room position={[-6.7, 0, -4.15]} size={[3.0, 2.9]} name="Hangout" />
      <Room position={[6.7, 0, -4.15]} size={[3.0, 2.9]} name="Kitchen" />

      <Room position={[-7.0, 0, -1.1]} size={[2.7, 2.4]} name="Rating Team A" />
      <Room position={[-7.0, 0, 1.7]} size={[2.7, 2.4]} name="Rating Team B" />
      <Room position={[7.0, 0, -1.1]} size={[2.7, 2.4]} name="Rating Team C" />
      <Room position={[7.0, 0, 1.7]} size={[2.7, 2.4]} name="Rating Team D" />

      <Room position={[-7.0, 0, 4.55]} size={[2.7, 1.9]} name="PSC Focus" />
      <Room position={[-3.8, 0, 4.55]} size={[2.2, 1.9]} name="Vivek Cabin" />
      <Room position={[-1.2, 0, 4.55]} size={[2.2, 1.9]} name="Your Cabin" />
      <Room position={[1.4, 0, 4.55]} size={[2.2, 1.9]} name="Review" />
      <Room position={[4.0, 0, 4.55]} size={[2.2, 1.9]} name="Admin" />
      <Room position={[6.7, 0, 4.55]} size={[2.4, 1.9]} name="Meeting" />

      <Box position={[0, 0.02, 0.5]} scale={[6.8, 0.04, 4.5]} color="#ffffff" />
      <RoomName position={[0, 0.16, 0.5]} title="Central Rating Floor" />

      <WorkBench position={[-2.2, 0, -0.4]} />
      <WorkBench position={[2.2, 0, -0.4]} />
      <WorkBench position={[-2.2, 0, 1.25]} />
      <WorkBench position={[2.2, 0, 1.25]} />

      <WorkBench position={[0, 0, -4.35]} desks={5} />
      <SmallDesk position={[-6.8, 0, -1.2]} />
      <SmallDesk position={[-7.4, 0, 1.6]} />
      <SmallDesk position={[6.8, 0, -1.2]} />
      <SmallDesk position={[7.4, 0, 1.6]} />
      <SmallDesk position={[-1.2, 0, 4.5]} />
      <SmallDesk position={[-3.8, 0, 4.5]} />
      <SmallDesk position={[1.4, 0, 4.5]} />

      <Plant position={[-4.5, 0, -2.4]} />
      <Plant position={[4.6, 0, -2.4]} />
      <Plant position={[0, 0, 3.1]} />
      <Plant position={[8.2, 0, -4.8]} />

      <Avatar position={[-2.9, 0.12, -0.4]} label="Y" status="green" />
      <Avatar position={[2.8, 0.12, -0.4]} label="V" status="gold" />
      <Avatar position={[-1.7, 0.12, 1.2]} label="R" status="green" />
      <Avatar position={[3.0, 0.12, 1.3]} label="A" status="red" />
      <Avatar position={[0, 0.12, -4.2]} label="M" status="green" />
      <Avatar position={[-7.1, 0.12, -1.1]} label="T1" status="green" />
      <Avatar position={[7.1, 0.12, 1.8]} label="T2" status="red" />
      <Avatar position={[-1.2, 0.12, 4.4]} label="U" status="green" />

      <Html position={[-7, 2.2, -1.2]} center transform>
        <RoomCard title="Rating Team A" status="Active Room" people={['Y', 'V']} button="Enter Team" />
      </Html>

      <Html position={[0, 2.4, -4.3]} center transform>
        <RoomCard title="Manager Room" status="Review Open" people={['M', 'A']} button="Knock" />
      </Html>

      <Html position={[7, 2.2, 1.7]} center transform>
        <RoomCard title="Rating Team D" status="Needs Review" people={['R', 'T']} button="Join" />
      </Html>
    </group>
  );
}

export default function CabinDashboard({
  userName = 'Synchro User',
  onBackToOffice,
  onPunchOut,
}: CabinDashboardProps) {
  return (
    <div className="cabin-3d-page">
      <header className="cabin-map-topbar">
        <button onClick={onBackToOffice}>
          <ArrowLeft size={17} />
          Office
        </button>

        <div className="cabin-map-brand">
          <strong>Synchro Cabin Floor</strong>
          <span>{userName}</span>
        </div>

        <button onClick={onPunchOut}>
          <LogOut size={17} />
          Punch Out
        </button>
      </header>

      <Canvas shadows className="cabin-canvas">
        <OrthographicCamera makeDefault position={[7, 8, 7]} zoom={72} />
        <ambientLight intensity={1.8} />
        <directionalLight position={[4, 8, 6]} intensity={2.2} castShadow />
        <OfficeMap />
        <OrbitControls
          enableRotate={false}
          enablePan={false}
          enableZoom
          minZoom={52}
          maxZoom={105}
        />
      </Canvas>

      <div className="map-help">
        <Users size={16} />
        Select a room to begin. Zoom is enabled.
      </div>
    </div>
  );
}