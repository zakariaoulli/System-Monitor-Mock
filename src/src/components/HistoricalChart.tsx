import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Loader2 } from 'lucide-react'
import { getMachineHistory } from '../services/api'
import { toast } from 'sonner@2.0.3'

type TimeWindow = '6h' | '24h' | '7d' | '30d'

interface HistoricalChartProps {
  machineId: string
  useMockData?: boolean // Use mock data until backend is connected
}

export function HistoricalChart({ machineId, useMockData = true }: HistoricalChartProps) {
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('24h')
  const [isLoading, setIsLoading] = useState(false)
  const [chartData, setChartData] = useState<any[]>([])

  // Generate mock historical data
  const generateMockData = (window: TimeWindow) => {
    const points = window === '6h' ? 72 : window === '24h' ? 144 : window === '7d' ? 168 : 720
    const now = new Date()
    const data = []

    for (let i = points; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * (window === '6h' ? 5 : window === '24h' ? 10 : window === '7d' ? 60 : 60) * 60 * 1000)
      
      data.push({
        timestamp: timestamp.toISOString(),
        time: timestamp.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          ...(window === '7d' || window === '30d' ? { month: 'short', day: 'numeric' } : {})
        }),
        cpu_usage: 30 + Math.random() * 40 + Math.sin(i / 10) * 15,
        memory_usage: 50 + Math.random() * 30 + Math.cos(i / 8) * 10,
        disk_usage: 45 + Math.random() * 10
      })
    }

    return data
  }

  useEffect(() => {
    const loadHistory = async () => {
      setIsLoading(true)
      
      try {
        if (useMockData) {
          // Use mock data
          await new Promise(resolve => setTimeout(resolve, 500)) // Simulate loading
          const mockData = generateMockData(timeWindow)
          setChartData(mockData)
        } else {
          // Call real backend API
          const history = await getMachineHistory(machineId, {
            timeWindow,
            metrics: 'cpu_usage,memory_usage,disk_usage'
          })
          
          // Transform backend data to chart format
          const transformed = history.data.map((point: any) => ({
            timestamp: point.timestamp,
            time: new Date(point.timestamp).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            cpu_usage: point.cpu_usage,
            memory_usage: point.memory_usage,
            disk_usage: point.disk_usage
          }))
          
          setChartData(transformed)
        }
      } catch (error) {
        console.error('Failed to load historical data:', error)
        toast.error('Failed to load historical data')
        // Fallback to mock data
        const mockData = generateMockData(timeWindow)
        setChartData(mockData)
      } finally {
        setIsLoading(false)
      }
    }

    loadHistory()
  }, [machineId, timeWindow, useMockData])

  const timeWindowOptions: { value: TimeWindow; label: string }[] = [
    { value: '6h', label: '6 Hours' },
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' }
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Performance History</CardTitle>
          <div className="flex gap-1.5">
            {timeWindowOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setTimeWindow(option.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  timeWindow === option.value
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 11 }}
                stroke="#9ca3af"
              />
              <YAxis 
                tick={{ fontSize: 11 }}
                stroke="#9ca3af"
                domain={[0, 100]}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  fontSize: '12px'
                }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '12px' }}
              />
              <Line 
                type="monotone" 
                dataKey="cpu_usage" 
                stroke="#6366f1" 
                name="CPU %"
                strokeWidth={2}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="memory_usage" 
                stroke="#10b981" 
                name="Memory %"
                strokeWidth={2}
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="disk_usage" 
                stroke="#f59e0b" 
                name="Disk %"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
        
        {!isLoading && useMockData && (
          <p className="text-xs text-gray-500 mt-2 text-center">
            📊 Showing mock historical data. Connect to backend to see real trends.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
