'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { Wand2, BookOpen, Users, Sparkles, Zap, Shield, AlertCircle } from 'lucide-react'

interface SpellResult {
  name: string
  incantation: string
  effect: string
  difficulty: string
  house: string
}

interface HouseInfo {
  name: string
  colors: string
  founder: string
  traits: string[]
  mascot: string
}

interface CharacterCreation {
  name: string
  house: string
  patronus: string
  wand: string
}

const houses: HouseInfo[] = [
  {
    name: 'Gryffindor',
    colors: 'text-red-600',
    founder: 'Godric Gryffindor',
    traits: ['Brave', 'Bold', 'Daring', 'Determined'],
    mascot: 'Lion'
  },
  {
    name: 'Slytherin',
    colors: 'text-green-600',
    founder: 'Salazar Slytherin',
    traits: ['Cunning', 'Ambitious', 'Resourceful', 'Determined'],
    mascot: 'Serpent'
  },
  {
    name: 'Ravenclaw',
    colors: 'text-blue-600',
    founder: 'Rowena Ravenclaw',
    traits: ['Intelligent', 'Wise', 'Creative', 'Eccentric'],
    mascot: 'Eagle'
  },
  {
    name: 'Hufflepuff',
    colors: 'text-yellow-600',
    founder: 'Helga Hufflepuff',
    traits: ['Loyal', 'Patient', 'Fair', 'Hardworking'],
    mascot: 'Badger'
  }
]

export default function HarryPotterApp() {
  const [activeTab, setActiveTab] = useState('home')
  const [character, setCharacter] = useState<CharacterCreation>({
    name: '',
    house: 'Gryffindor',
    patronus: '',
    wand: ''
  })
  const [spellQuery, setSpellQuery] = useState('')
  const [spellResult, setSpellResult] = useState<SpellResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savedCharacter, setSavedCharacter] = useState<CharacterCreation | null>(null)

  async function generateSpell(e: React.FormEvent) {
    e.preventDefault()
    if (!spellQuery.trim()) return

    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create a magical spell with this description: "${spellQuery}". Return a JSON object with: name, incantation (Latin-sounding), effect (what the spell does), difficulty (Beginner/Intermediate/Advanced), and house (which Hogwarts house would use it most).`
        })
      })

      const data = await res.json()
      if (data.success && data.response) {
        try {
          const parsed = typeof data.response === 'string' ? JSON.parse(data.response) : data.response
          setSpellResult(parsed)
        } catch {
          setSpellResult({
            name: 'Mysterious Spell',
            incantation: 'Incantatum ' + spellQuery.split(' ')[0],
            effect: typeof data.response === 'string' ? data.response : 'A magical effect',
            difficulty: 'Advanced',
            house: 'Gryffindor'
          })
        }
      }
    } catch (err) {
      setError('Failed to conjure spell. Try again, wizard!')
    } finally {
      setLoading(false)
    }
  }

  async function generateCharacterStory() {
    if (!character.name.trim()) {
      setError('Please enter your wizard name!')
      return
    }

    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create a brief magical background story (2-3 sentences) for a wizard named ${character.name} from House ${character.house} with a ${character.patronus || 'unknown'} patronus and a ${character.wand || 'unknown'} wand. Make it immersive and whimsical.`
        })
      })

      const data = await res.json()
      if (data.success) {
        setSavedCharacter({
          ...character,
          patronus: character.patronus || 'Discovering...',
          wand: character.wand || 'Discovering...'
        })
        setError('')
      }
    } catch (err) {
      setError('Sorting hat encountered an error!')
    } finally {
      setLoading(false)
    }
  }

  function handleCharacterChange(field: keyof CharacterCreation, value: string) {
    setCharacter(prev => ({ ...prev, [field]: value }))
  }

  const selectedHouse = houses.find(h => h.name === character.house)

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-900 via-amber-900 to-black">
      {/* Magical Header */}
      <div className="border-b-2 border-yellow-600 bg-gradient-to-r from-amber-950 to-yellow-950 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Wand2 className="w-8 h-8 text-yellow-300" />
            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-100">
              Wizarding Archive
            </h1>
          </div>
          <p className="text-yellow-200 text-sm">Explore magic, create spells, discover your wizarding identity</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {error && (
          <Alert className="bg-red-900 border-red-700 text-red-100">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-amber-950 border border-yellow-600">
            <TabsTrigger value="home" className="data-[state=active]:bg-yellow-600 data-[state=active]:text-black">
              <BookOpen className="w-4 h-4 mr-2" />
              Spellbook
            </TabsTrigger>
            <TabsTrigger value="character" className="data-[state=active]:bg-yellow-600 data-[state=active]:text-black">
              <Users className="w-4 h-4 mr-2" />
              Character
            </TabsTrigger>
            <TabsTrigger value="houses" className="data-[state=active]:bg-yellow-600 data-[state=active]:text-black">
              <Shield className="w-4 h-4 mr-2" />
              Houses
            </TabsTrigger>
          </TabsList>

          {/* Spellbook Tab */}
          <TabsContent value="home" className="space-y-6">
            <Card className="bg-amber-950 border-yellow-600">
              <CardHeader className="border-b border-yellow-600">
                <CardTitle className="text-yellow-300 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Spell Generator
                </CardTitle>
                <CardDescription className="text-yellow-200">
                  Conjure a custom spell by describing its purpose
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={generateSpell} className="space-y-4">
                  <Textarea
                    placeholder="e.g., A spell that makes objects float gracefully..."
                    value={spellQuery}
                    onChange={e => setSpellQuery(e.target.value)}
                    className="bg-yellow-950 border-yellow-600 text-yellow-50 placeholder:text-yellow-700"
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-yellow-600 hover:bg-yellow-500 text-black font-bold"
                  >
                    {loading ? (
                      <>
                        <Spinner className="w-4 h-4 mr-2" />
                        Conjuring...
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        Generate Spell
                      </>
                    )}
                  </Button>
                </form>

                {spellResult && (
                  <div className="mt-6 space-y-4 p-4 rounded-lg bg-yellow-900 border border-yellow-600">
                    <div>
                      <h3 className="text-xl font-bold text-yellow-300">{spellResult.name}</h3>
                      <p className="text-yellow-200 italic">{spellResult.incantation}</p>
                    </div>
                    <div>
                      <p className="text-sm text-yellow-300 font-semibold">Effect:</p>
                      <p className="text-yellow-100">{spellResult.effect}</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Badge className="bg-purple-700 text-white">{spellResult.difficulty}</Badge>
                      <Badge className="bg-blue-700 text-white">{spellResult.house}</Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Character Tab */}
          <TabsContent value="character" className="space-y-6">
            <Card className="bg-amber-950 border-yellow-600">
              <CardHeader className="border-b border-yellow-600">
                <CardTitle className="text-yellow-300 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Your Wizarding Profile
                </CardTitle>
                <CardDescription className="text-yellow-200">
                  Create your magical identity
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-yellow-300 font-semibold block mb-2">Wizard Name</label>
                  <Input
                    placeholder="Enter your wizard name"
                    value={character.name}
                    onChange={e => handleCharacterChange('name', e.target.value)}
                    className="bg-yellow-950 border-yellow-600 text-yellow-50 placeholder:text-yellow-700"
                  />
                </div>

                <div>
                  <label className="text-yellow-300 font-semibold block mb-2">Hogwarts House</label>
                  <Select value={character.house} onValueChange={value => handleCharacterChange('house', value)}>
                    <SelectTrigger className="bg-yellow-950 border-yellow-600 text-yellow-50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-amber-950 border-yellow-600">
                      {houses.map(house => (
                        <SelectItem key={house.name} value={house.name} className="text-yellow-50">
                          {house.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedHouse && (
                    <p className={`text-sm mt-2 ${selectedHouse.colors} font-semibold`}>
                      Founded by {selectedHouse.founder} • Mascot: {selectedHouse.mascot}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-yellow-300 font-semibold block mb-2">Patronus (e.g., Phoenix, Stag)</label>
                  <Input
                    placeholder="Your magical protector"
                    value={character.patronus}
                    onChange={e => handleCharacterChange('patronus', e.target.value)}
                    className="bg-yellow-950 border-yellow-600 text-yellow-50 placeholder:text-yellow-700"
                  />
                </div>

                <div>
                  <label className="text-yellow-300 font-semibold block mb-2">Wand (e.g., Holly wood, Phoenix feather core)</label>
                  <Input
                    placeholder="Your wand composition"
                    value={character.wand}
                    onChange={e => handleCharacterChange('wand', e.target.value)}
                    className="bg-yellow-950 border-yellow-600 text-yellow-50 placeholder:text-yellow-700"
                  />
                </div>

                <Button
                  onClick={generateCharacterStory}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold"
                >
                  {loading ? (
                    <>
                      <Spinner className="w-4 h-4 mr-2" />
                      Generating Story...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Your Story
                    </>
                  )}
                </Button>

                {savedCharacter && (
                  <div className="mt-6 p-4 rounded-lg bg-blue-900 border border-blue-600">
                    <h3 className="text-lg font-bold text-blue-300 mb-2">{savedCharacter.name}</h3>
                    <div className="space-y-2 text-blue-100 text-sm">
                      <p>House: <span className="font-semibold">{savedCharacter.house}</span></p>
                      <p>Patronus: <span className="font-semibold">{savedCharacter.patronus}</span></p>
                      <p>Wand: <span className="font-semibold">{savedCharacter.wand}</span></p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Houses Tab */}
          <TabsContent value="houses" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {houses.map(house => (
                <Card key={house.name} className="bg-amber-950 border-yellow-600">
                  <CardHeader className="pb-3">
                    <CardTitle className={`text-2xl ${house.colors}`}>{house.name}</CardTitle>
                    <CardDescription className="text-yellow-300">{house.founder}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-sm text-yellow-300 font-semibold mb-2">House Traits:</p>
                      <div className="flex flex-wrap gap-2">
                        {house.traits.map(trait => (
                          <Badge key={trait} className="bg-yellow-700 text-yellow-100 text-xs">
                            {trait}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-yellow-300 font-semibold">Mascot:</p>
                      <p className="text-yellow-100">{house.mascot}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <div className="border-t border-yellow-600 bg-gradient-to-r from-amber-950 to-yellow-950 p-6 mt-12">
        <div className="max-w-6xl mx-auto text-center text-yellow-300 text-sm">
          <p>Welcome to the Wizarding Archive • Mischief Managed</p>
        </div>
      </div>
    </div>
  )
}
