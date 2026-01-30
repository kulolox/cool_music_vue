import type { Song, Playlist } from '../types/music'

const mockSongs: Song[] = [
  {
    id: '1',
    name: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 200,
    cover: 'https://picsum.photos/seed/song1/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    lyrics: '[00:00.00]Blinding Lights\n[00:10.00]I\'ve been tryna call\n[00:15.00]I\'ve been on my own for long enough\n[00:20.00]Maybe you can show me how to love, maybe\n[00:30.00]I\'m going through withdrawals\n[00:35.00]You don\'t even have to do too much\n[00:40.00]You can turn me on with just a touch, baby'
  },
  {
    id: '2',
    name: 'Shape of You',
    artist: 'Ed Sheeran',
    album: '÷ (Divide)',
    duration: 234,
    cover: 'https://picsum.photos/seed/song2/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    lyrics: '[00:00.00]Shape of You\n[00:10.00]The club isn\'t the best place to find a lover\n[00:15.00]So the bar is where I go\n[00:20.00]Me and my friends at the table doing shots\n[00:25.00]Drinking fast and then we talk slow'
  },
  {
    id: '3',
    name: 'Dance Monkey',
    artist: 'Tones and I',
    album: 'The Kids Are Coming',
    duration: 210,
    cover: 'https://picsum.photos/seed/song3/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    lyrics: '[00:00.00]Dance Monkey\n[00:10.00]They say oh my god I see the way you shine\n[00:15.00]Take your hand, my dear, and place them both in mine\n[00:20.00]You know you stopped me dead when I was passing by'
  },
  {
    id: '4',
    name: 'Levitating',
    artist: 'Dua Lipa',
    album: 'Future Nostalgia',
    duration: 203,
    cover: 'https://picsum.photos/seed/song4/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    lyrics: '[00:00.00]Levitating\n[00:10.00]If you wanna run away with me\n[00:15.00]I know a galaxy and I can take you for a ride\n[00:20.00]I had a premonition that we fell into a rhythm\n[00:25.00]Where the music don\'t stop for life'
  },
  {
    id: '5',
    name: 'Watermelon Sugar',
    artist: 'Harry Styles',
    album: 'Fine Line',
    duration: 174,
    cover: 'https://picsum.photos/seed/song5/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    lyrics: '[00:00.00]Watermelon Sugar\n[00:10.00]Tastes like strawberries\n[00:15.00]On a summer evening\n[00:20.00]And it sounds just like a song\n[00:25.00]I want more berries'
  },
  {
    id: '6',
    name: 'Bad Guy',
    artist: 'Billie Eilish',
    album: 'WHEN WE ALL FALL ASLEEP...',
    duration: 194,
    cover: 'https://picsum.photos/seed/song6/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    lyrics: '[00:00.00]Bad Guy\n[00:10.00]White shirt now red, my bloody nose\n[00:15.00]Sleepin\', you\'re on your tippy toes\n[00:20.00]Creepin\' around like no one knows\n[00:25.00]Think you\'re so criminal'
  },
  {
    id: '7',
    name: 'Circles',
    artist: 'Post Malone',
    album: 'Hollywood\'s Bleeding',
    duration: 215,
    cover: 'https://picsum.photos/seed/song7/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    lyrics: '[00:00.00]Circles\n[00:10.00]Seasons change and our love went cold\n[00:15.00]Feed the flame \'cause we can\'t let go\n[00:20.00]Run away, but we\'re running in circles'
  },
  {
    id: '8',
    name: 'Savage Love',
    artist: 'Jawsh 685',
    album: 'Savage Love',
    duration: 171,
    cover: 'https://picsum.photos/seed/song8/300/300',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    lyrics: '[00:00.00]Savage Love\n[00:10.00]If I woke up without ya, I don\'t know what I would do\n[00:15.00]Thought I could be single forever \'til I met you\n[00:20.00]Usually don\'t be fallin\', be fallin\', fallin\' fast'
  }
]

const mockPlaylists: Playlist[] = [
  {
    id: 'playlist1',
    name: '每日推荐',
    cover: 'https://picsum.photos/seed/playlist1/300/300',
    description: '根据你的喜好推荐',
    songCount: 30,
    songs: mockSongs.slice(0, 5)
  },
  {
    id: 'playlist2',
    name: '流行热歌',
    cover: 'https://picsum.photos/seed/playlist2/300/300',
    description: '当下最流行的歌曲',
    songCount: 50,
    songs: mockSongs.slice(2, 7)
  },
  {
    id: 'playlist3',
    name: '欧美金曲',
    cover: 'https://picsum.photos/seed/playlist3/300/300',
    description: '经典欧美音乐',
    songCount: 40,
    songs: mockSongs.slice(1, 6)
  },
  {
    id: 'playlist4',
    name: '深夜必备',
    cover: 'https://picsum.photos/seed/playlist4/300/300',
    description: '适合夜晚聆听',
    songCount: 20,
    songs: mockSongs.slice(3, 8)
  },
  {
    id: 'playlist5',
    name: '运动健身',
    cover: 'https://picsum.photos/seed/playlist5/300/300',
    description: '动感节拍',
    songCount: 35,
    songs: mockSongs
  }
]

export const mockData = {
  getRecommendedSongs: (): Song[] => mockSongs.sort(() => Math.random() - 0.5).slice(0, 5),
  getPlaylists: (): Playlist[] => mockPlaylists,
  getNewSongs: (): Song[] => mockSongs.slice(4, 8),
  searchSongs: (query: string): Song[] => {
    const lowerQuery = query.toLowerCase()
    return mockSongs.filter(song => 
      song.name.toLowerCase().includes(lowerQuery) ||
      song.artist.toLowerCase().includes(lowerQuery) ||
      song.album.toLowerCase().includes(lowerQuery)
    )
  },
  getSongById: (id: string): Song | undefined => mockSongs.find(s => s.id === id),
  getSongLyrics: (songId: string): string => {
    const song = mockSongs.find(s => s.id === songId)
    return song?.lyrics || '[00:00.00]暂无歌词'
  }
}
