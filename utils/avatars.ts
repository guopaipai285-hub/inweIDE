import { User, UserRole } from '../types';

type AvatarTone = 'girl' | 'boy' | 'neutral';

export type AvatarPreset = {
  id: string;
  name: string;
  tone: AvatarTone;
  url: string;
};

const AVATAR_VERSION = 'futureide-real-avatar-v1';

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'avatar01', name: '星花', tone: 'girl', url: `/avatars/avatar01.png?v=${AVATAR_VERSION}` },
  { id: 'avatar02', name: '雪羽', tone: 'girl', url: `/avatars/avatar02.png?v=${AVATAR_VERSION}` },
  { id: 'avatar03', name: '夜岚', tone: 'neutral', url: `/avatars/avatar03.png?v=${AVATAR_VERSION}` },
  { id: 'avatar04', name: '雾樱', tone: 'girl', url: `/avatars/avatar04.png?v=${AVATAR_VERSION}` },
  { id: 'avatar05', name: '绮露', tone: 'girl', url: `/avatars/avatar05.png?v=${AVATAR_VERSION}` },
  { id: 'avatar06', name: '白曜', tone: 'boy', url: `/avatars/avatar06.png?v=${AVATAR_VERSION}` },
  { id: 'avatar07', name: '苍金', tone: 'boy', url: `/avatars/avatar07.png?v=${AVATAR_VERSION}` },
  { id: 'avatar08', name: '蓝铃', tone: 'girl', url: `/avatars/avatar08.png?v=${AVATAR_VERSION}` },
  { id: 'avatar09', name: '暖杏', tone: 'girl', url: `/avatars/avatar09.png?v=${AVATAR_VERSION}` },
  { id: 'avatar10', name: '薄荷', tone: 'girl', url: `/avatars/avatar10.png?v=${AVATAR_VERSION}` },
  { id: 'avatar11', name: '梦桃', tone: 'girl', url: `/avatars/avatar11.png?v=${AVATAR_VERSION}` },
  { id: 'avatar12', name: '晴粉', tone: 'girl', url: `/avatars/avatar12.png?v=${AVATAR_VERSION}` },
  { id: 'avatar13', name: '玄川', tone: 'boy', url: `/avatars/avatar13.png?v=${AVATAR_VERSION}` },
  { id: 'avatar14', name: '流霜', tone: 'boy', url: `/avatars/avatar14.png?v=${AVATAR_VERSION}` },
  { id: 'avatar15', name: '蝶影', tone: 'neutral', url: `/avatars/avatar15.png?v=${AVATAR_VERSION}` },
  { id: 'avatar16', name: '晨光', tone: 'neutral', url: `/avatars/avatar16.png?v=${AVATAR_VERSION}` },
  { id: 'avatar17', name: '绫雾', tone: 'girl', url: `/avatars/avatar17.png?v=${AVATAR_VERSION}` },
  { id: 'avatar18', name: '月砂', tone: 'neutral', url: `/avatars/avatar18.png?v=${AVATAR_VERSION}` },
  { id: 'avatar19', name: '青澜', tone: 'boy', url: `/avatars/avatar19.png?v=${AVATAR_VERSION}` },
];

const hashString = (value: string) => {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
};

const pickPreset = (candidates: AvatarPreset[], seed: string) => {
  const pool = candidates.length > 0 ? candidates : AVATAR_PRESETS;
  return pool[hashString(seed) % pool.length];
};

export const getAvatarPreset = (options: {
  gender?: User['gender'];
  role?: UserRole;
  seed?: string;
}) => {
  const { gender = '其他', role, seed = 'futureide' } = options;
  let candidates = AVATAR_PRESETS;

  if (gender === '女') {
    candidates = AVATAR_PRESETS.filter((avatar) => avatar.tone === 'girl' || avatar.tone === 'neutral');
  } else if (gender === '男') {
    candidates = AVATAR_PRESETS.filter((avatar) => avatar.tone === 'boy' || avatar.tone === 'neutral');
  }

  if (role === UserRole.ADMIN) {
    candidates = AVATAR_PRESETS.filter((avatar) => ['avatar02', 'avatar07', 'avatar14', 'avatar16'].includes(avatar.id));
  } else if (role === UserRole.TEACHER) {
    candidates = candidates.filter((avatar) => !['avatar11', 'avatar12'].includes(avatar.id));
  }

  return pickPreset(candidates, `${role ?? 'guest'}-${gender}-${seed}`);
};

export const getAvatarUrl = (options: {
  gender?: User['gender'];
  role?: UserRole;
  seed?: string;
}) => getAvatarPreset(options).url;

export const needsAvatarRefresh = (avatar?: string | null) => {
  if (!avatar) return true;
  return (
    avatar.includes('api.dicebear.com')
    || avatar.includes('lh3.googleusercontent.com/aida-public')
    || avatar.includes('/default-admin-avatar.png')
    || avatar.startsWith('data:image/svg+xml')
    || (avatar.includes('/avatars/') && !avatar.includes(AVATAR_VERSION))
  );
};

export const normalizeUserAvatar = (user: User): User => {
  if (!needsAvatarRefresh(user.avatar)) {
    return user;
  }

  return {
    ...user,
    avatar: getAvatarUrl({
      gender: user.gender,
      role: user.role,
      seed: `${user.name}-${user.studentId}-${user.id}`,
    }),
  };
};
