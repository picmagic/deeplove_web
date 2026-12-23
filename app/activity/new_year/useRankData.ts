'use client'

import { useEffect, useState } from 'react'
import { ACCESS_KEY, generateTraceId, getAuth, onUserInfo } from '@/lib/utils'

export interface RankItem {
    coin: number
    icon: string | null
    id: number
    name: string
}

export interface RankData {
    list: RankItem[]
    myCoin: number
    myRank: number
}

const fetchRank = async (token: string, basicParams: string): Promise<RankData> => {
    const url = new URL(`/api/proxy/${ACCESS_KEY}/user/chatCoin/rank`, window.location.origin)
    const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'YY-Basic-Params': basicParams,
            'Accept': 'application/json',
            'traceId': generateTraceId(),
        },
    })
    if (!response.ok) throw new Error('request error')
    const json = await response.json()
    if (!json?.data) throw new Error('empty data')
    return {
        list: json.data.list ?? [],
        myCoin: json.data.myCoin ?? 0,
        myRank: json.data.myRank ?? 0,
    }
}

export const useRankData = () => {
    const [data, setData] = useState<RankData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        let reqId = 0

        // 只采用最后一次请求的结果
        const run = async (getAuthInfo: () => Promise<{ token: string; basicParams: string }>) => {
            const id = ++reqId
            try {
                const { token, basicParams } = await getAuthInfo()
                const result = await fetchRank(token, basicParams)
                if (id !== reqId) return
                setData(result)
                setError(false)
            } catch (e) {
                console.error(e)
                if (id !== reqId) return
                setError(true)
            } finally {
                if (id === reqId) setLoading(false)
            }
        }

        run(getAuth)
        // 注入晚于首次请求（如 App 内等待超时）时，用注入的用户重新拉取
        const off = onUserInfo((info) => run(async () => info))

        return () => {
            off()
            reqId++
        }
    }, [])

    return { data, loading, error }
}
