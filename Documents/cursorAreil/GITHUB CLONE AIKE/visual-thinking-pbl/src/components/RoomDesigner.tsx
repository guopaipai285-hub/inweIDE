import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  TransformControls, 
  PerspectiveCamera, 
  ContactShadows, 
  Environment, 
  Float,
  Html,
  Text,
  Image as ThreeImage
} from '@react-three/drei';
import * as THREE from 'three';
import { 
  Plus, Trash2, Move, Maximize2, 
  Layout, Lamp, Bed, Table, Sofa, 
  UserPlus, Square as WindowIcon, 
  Upload, X, Check, RotateCcw, MousePointer2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui-elements';
import { cn } from '@/src/lib/utils';

// --- Types ---
interface FurnitureItem {
  id: string;
  type: 'bed' | 'desk' | 'chair' | 'lamp' | 'cushion' | 'shelf' | 'character';
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  imageUrl?: string;
}

interface RoomConfig {
  width: number;
  height: number;
  depth: number;
  windowPosition: number; // 0 to 1 along the back wall
}

// --- Furniture Models (Simple Geometries) ---
const FurnitureModel = React.forwardRef(({ item, onSelect, isSelected }: { item: FurnitureItem; onSelect: () => void; isSelected: boolean }, ref: React.ForwardedRef<THREE.Group>) => {
  const renderModel = () => {
    switch (item.type) {
      case 'bed':
        return (
          <group>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[2, 0.4, 3]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.5, -1.3]}>
              <boxGeometry args={[2, 0.6, 0.2]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.45, 1]}>
              <boxGeometry args={[1.6, 0.1, 0.8]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        );
      case 'desk':
        return (
          <group>
            <mesh position={[0, 0.7, 0]}>
              <boxGeometry args={[2, 0.1, 1]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[-0.9, 0.35, -0.4]}>
              <boxGeometry args={[0.1, 0.7, 0.1]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[0.9, 0.35, -0.4]}>
              <boxGeometry args={[0.1, 0.7, 0.1]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[-0.9, 0.35, 0.4]}>
              <boxGeometry args={[0.1, 0.7, 0.1]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[0.9, 0.35, 0.4]}>
              <boxGeometry args={[0.1, 0.7, 0.1]} />
              <meshStandardMaterial color="#333" />
            </mesh>
          </group>
        );
      case 'chair':
        return (
          <group>
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[0.6, 0.1, 0.6]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.8, -0.25]}>
              <boxGeometry args={[0.6, 0.8, 0.1]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.4]} />
              <meshStandardMaterial color="#333" />
            </mesh>
          </group>
        );
      case 'lamp':
        return (
          <group>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.1]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 1]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[0, 1, 0]}>
              <coneGeometry args={[0.3, 0.4, 32]} />
              <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={0.5} />
            </mesh>
            <pointLight position={[0, 1, 0]} intensity={1} color={item.color} />
          </group>
        );
      case 'cushion':
        return (
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.6, 0.2, 0.6]} />
            <meshStandardMaterial color={item.color} roughness={0.8} />
          </mesh>
        );
      case 'shelf':
        return (
          <group>
            <mesh position={[0, 1, 0]}>
              <boxGeometry args={[1.5, 2, 0.4]} />
              <meshStandardMaterial color={item.color} />
            </mesh>
            {/* Shelves */}
            {[0.5, 1, 1.5].map((y, i) => (
              <mesh key={i} position={[0, y, 0.05]}>
                <boxGeometry args={[1.4, 0.05, 0.35]} />
                <meshStandardMaterial color="#fff" />
              </mesh>
            ))}
          </group>
        );
      case 'character':
        if (item.imageUrl) {
          return (
            <group>
              <ThreeImage 
                url={item.imageUrl} 
                transparent 
                scale={[1.5, 2.5]} 
                position={[0, 1.25, 0]}
              />
              <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.4, 0.4, 0.1]} />
                <meshStandardMaterial color="#000" opacity={0.2} transparent />
              </mesh>
            </group>
          );
        }
        return null;
      default:
        return null;
    }
  };

  return (
    <group 
      ref={ref} 
      position={item.position} 
      rotation={item.rotation} 
      scale={item.scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {renderModel()}
      {isSelected && (
        <mesh position={[0, 0, 0]} scale={[1.1, 1.1, 1.1]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#00ff00" wireframe />
        </mesh>
      )}
    </group>
  );
});

// --- Room Component ---
const Room = ({ config }: { config: RoomConfig }) => {
  const windowX = (config.windowPosition - 0.5) * config.width;
  
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[config.width, config.depth]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>
      
      {/* Back Wall with Window Hole */}
      <group position={[0, config.height / 2, -config.depth / 2]}>
        {/* Left part */}
        <mesh position={[(-config.width / 2 + (windowX - 1)) / 2, 0, 0]}>
          <boxGeometry args={[config.width / 2 + windowX - 1, config.height, 0.1]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Right part */}
        <mesh position={[(config.width / 2 + (windowX + 1)) / 2, 0, 0]}>
          <boxGeometry args={[config.width / 2 - windowX - 1, config.height, 0.1]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Top part */}
        <mesh position={[windowX, (config.height / 2 + 1) / 2, 0]}>
          <boxGeometry args={[2, config.height / 2 - 1, 0.1]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Bottom part */}
        <mesh position={[windowX, (-config.height / 2 + 0.5) / 2, 0]}>
          <boxGeometry args={[2, 0.5, 0.1]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        
        {/* Window Frame */}
        <mesh position={[windowX, 0.25, 0]}>
          <boxGeometry args={[2.1, 1.6, 0.15]} />
          <meshStandardMaterial color="#333" wireframe />
        </mesh>
        
        {/* View through window */}
        <mesh position={[windowX, 0.25, -0.5]}>
          <planeGeometry args={[2, 1.5]} />
          <meshBasicMaterial color="#87CEEB" />
        </mesh>
      </group>
      
      {/* Left Wall */}
      <mesh position={[-config.width / 2, config.height / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[config.depth, config.height, 0.1]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      
      {/* Right Wall */}
      <mesh position={[config.width / 2, config.height / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[config.depth, config.height, 0.1]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      
      {/* Grid Helper */}
      <gridHelper args={[config.width, 10, 0xcccccc, 0xeeeeee]} position={[0, 0.01, 0]} />
    </group>
  );
};

// --- Main Designer Component ---
export default function RoomDesigner() {
  const [items, setItems] = useState<FurnitureItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [roomConfig, setRoomConfig] = useState<RoomConfig>({
    width: 8,
    height: 4,
    depth: 8,
    windowPosition: 0.5
  });
  const [mode, setMode] = useState<'translate' | 'rotate' | 'scale'>('translate');
  const [showInventory, setShowInventory] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<{ [key: string]: THREE.Group | null }>({});

  const addItem = (type: FurnitureItem['type'], color: string = '#3b82f6') => {
    const newItem: FurnitureItem = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color,
    };
    setItems([...items, newItem]);
    setSelectedId(newItem.id);
    setShowInventory(false);
  };

  const removeItem = () => {
    if (selectedId) {
      setItems(items.filter(item => item.id !== selectedId));
      setSelectedId(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        const newItem: FurnitureItem = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'character',
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          color: '#ffffff',
          imageUrl
        };
        setItems([...items, newItem]);
        setSelectedId(newItem.id);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectedItem = items.find(item => item.id === selectedId);

  return (
    <div className="w-full h-[800px] bg-surface-container-lowest rounded-[3rem] border-8 border-on-surface overflow-hidden relative flex flex-col">
      {/* Header / Controls */}
      <div className="p-6 border-b-4 border-on-surface flex items-center justify-between bg-white z-20">
        <div className="flex items-center gap-4">
          <div className="bg-primary text-white p-3 rounded-2xl shadow-lg">
            <Layout className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-black font-headline text-2xl tracking-tight">我的梦想房间</h3>
            <p className="text-sm font-chinese-hand opacity-60">从平面草图到立体空间</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant={mode === 'translate' ? 'primary' : 'ghost'}
            onClick={() => setMode('translate')}
            className="p-3 rounded-xl"
            title="移动"
          >
            <Move className="w-5 h-5" />
          </Button>
          <Button 
            variant={mode === 'rotate' ? 'primary' : 'ghost'}
            onClick={() => setMode('rotate')}
            className="p-3 rounded-xl"
            title="旋转"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
          <Button 
            variant={mode === 'scale' ? 'primary' : 'ghost'}
            onClick={() => setMode('scale')}
            className="p-3 rounded-xl"
            title="缩放"
          >
            <Maximize2 className="w-5 h-5" />
          </Button>
          <div className="w-px h-8 bg-on-surface/10 mx-2" />
          <Button 
            variant="secondary"
            onClick={removeItem}
            disabled={!selectedId}
            className="p-3 rounded-xl"
            title="删除"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 relative">
        <Canvas shadows gl={{ antialias: true }}>
          <PerspectiveCamera makeDefault position={[10, 10, 10]} fov={50} />
          <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2.1} />
          
          <ambientLight intensity={0.5} />
          <directionalLight 
            position={[5, 10, 5]} 
            intensity={1} 
            castShadow 
            shadow-mapSize={[1024, 1024]}
          />
          
          <Suspense fallback={null}>
            <Room config={roomConfig} />
            {items.map((item) => (
              <FurnitureModel 
                key={item.id} 
                ref={(el) => { itemRefs.current[item.id] = el; }}
                item={item} 
                isSelected={selectedId === item.id}
                onSelect={() => setSelectedId(item.id)}
              />
            ))}
            
            {selectedId && itemRefs.current[selectedId] && (
              <TransformControls 
                object={itemRefs.current[selectedId]!}
                mode={mode}
                onMouseUp={() => {
                  const mesh = itemRefs.current[selectedId];
                  if (mesh) {
                    setItems(prev => prev.map(item => {
                      if (item.id === selectedId) {
                        return {
                          ...item,
                          position: [mesh.position.x, mesh.position.y, mesh.position.z],
                          rotation: [mesh.rotation.x, mesh.rotation.y, mesh.rotation.z],
                          scale: [mesh.scale.x, mesh.scale.y, mesh.scale.z]
                        };
                      }
                      return item;
                    }));
                  }
                }}
              />
            )}
            
            <Environment preset="city" />
            <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />
          </Suspense>
        </Canvas>

        {/* Window Position Slider */}
        <div className="absolute top-1/2 right-8 -translate-y-1/2 flex flex-col items-center gap-4 bg-white/80 backdrop-blur-md p-4 rounded-3xl border-4 border-on-surface shadow-xl z-10">
          <span className="text-[10px] font-black uppercase tracking-widest vertical-text">窗户位置</span>
          <input 
            type="range" 
            min="0.1" 
            max="0.9" 
            step="0.01" 
            value={roomConfig.windowPosition}
            onChange={(e) => setRoomConfig({ ...roomConfig, windowPosition: parseFloat(e.target.value) })}
            className="h-48 w-2 appearance-none bg-on-surface/10 rounded-full cursor-pointer accent-primary"
            style={{ writingMode: 'bt-lr' } as any}
          />
          <WindowIcon className="w-5 h-5 text-primary" />
        </div>

        {/* Character Upload Button */}
        <div className="absolute bottom-8 left-8 z-10">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept="image/*" 
            className="hidden" 
          />
          <Button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-secondary text-white px-8 py-4 rounded-2xl font-black shadow-2xl hover:scale-105 transition-all flex items-center gap-3"
          >
            <Upload className="w-6 h-6" />
            <span>上传我的角色</span>
          </Button>
        </div>

        {/* Inventory Toggle */}
        <div className="absolute bottom-8 right-8 z-10">
          <Button 
            onClick={() => setShowInventory(!showInventory)}
            className="bg-primary text-white p-6 rounded-full shadow-2xl hover:scale-110 transition-all"
          >
            <Plus className={cn("w-8 h-8 transition-transform duration-500", showInventory && "rotate-45")} />
          </Button>
        </div>

        {/* Inventory Menu */}
        {showInventory && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute bottom-28 right-8 bg-white border-4 border-on-surface rounded-[2.5rem] p-8 shadow-2xl z-20 w-80"
          >
            <h4 className="font-black font-headline text-xl mb-6 flex items-center gap-2">
              <Layout className="w-5 h-5 text-primary" />
              添加家具
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <InventoryItem icon={<Bed />} label="床铺" onClick={() => addItem('bed', '#3b82f6')} />
              <InventoryItem icon={<Table />} label="书桌" onClick={() => addItem('desk', '#10b981')} />
              <InventoryItem icon={<Sofa />} label="椅子" onClick={() => addItem('chair', '#f59e0b')} />
              <InventoryItem icon={<Lamp />} label="台灯" onClick={() => addItem('lamp', '#ef4444')} />
              <InventoryItem icon={<Layout />} label="靠垫" onClick={() => addItem('cushion', '#8b5cf6')} />
              <InventoryItem icon={<Layout />} label="书架" onClick={() => addItem('shelf', '#6366f1')} />
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer Instructions */}
      <div className="p-4 bg-on-surface/5 border-t-4 border-on-surface flex justify-center gap-8">
        <InstructionStep icon={<MousePointer2 className="w-4 h-4" />} text="点击家具进行选择" />
        <InstructionStep icon={<Move className="w-4 h-4" />} text="左键旋转视角" />
        <InstructionStep icon={<Maximize2 className="w-4 h-4" />} text="滚轮缩放" />
      </div>
    </div>
  );
}

function InventoryItem({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-on-surface/10 hover:border-primary hover:bg-primary/5 transition-all group"
    >
      <div className="text-on-surface-variant group-hover:text-primary transition-colors">
        {icon}
      </div>
      <span className="text-xs font-bold font-chinese-hand">{label}</span>
    </button>
  );
}

function InstructionStep({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-40">
      {icon}
      <span>{text}</span>
    </div>
  );
}
