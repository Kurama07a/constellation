import { useEffect, useRef } from 'react'
import { BrowserNode } from '../../types/node'
import { useGraphStore } from '../../stores/graphStore'
import './WebviewContainer.css'

interface WebviewContainerProps {
    node: BrowserNode
}

// Extend the HTMLElement interface to include webview properties
declare global {
    namespace JSX {
        interface IntrinsicElements {
            webview: any
        }
    }
}

// Helper to normalize URLs (remove trailing slashes for comparison)
const normalizeUrl = (url: string) => {
    try {
        const u = new URL(url)
        return u.origin + u.pathname.replace(/\/$/, '') + u.search + u.hash
    } catch (e) {
        return url
    }
}

const WebviewContainer = ({ node }: WebviewContainerProps) => {
    const webviewRef = useRef<any>(null)
    const isFirstLoadRef = useRef(true) // Track initial load
    const { updateNode, spawnNode } = useGraphStore()

    useEffect(() => {
        const webview = webviewRef.current
        if (!webview) return

        // Set partition for session isolation
        webview.partition = node.partition

        // Page title updated
        const handlePageTitleUpdated = (e: any) => {
            updateNode(node.id, { title: e.title })
        }

        // Page favicon updated
        const handlePageFaviconUpdated = (e: any) => {
            if (e.favicons && e.favicons.length > 0) {
                updateNode(node.id, { favicon: e.favicons[0] })
            }
        }

        // Navigation events - spawn new node instead of navigating
        const handleWillNavigate = (e: any) => {
            const currentNormalized = normalizeUrl(node.url)
            const targetNormalized = normalizeUrl(e.url)
            const webviewSrcNormalized = normalizeUrl(webview.src)

            // Only intercept if it's a different URL
            if (targetNormalized !== currentNormalized && targetNormalized !== webviewSrcNormalized) {
                e.preventDefault()
                spawnNode(e.url, node.id)
            }
        }

        // Did navigate in page (SPA / Hash changes)
        const handleDidNavigateInPage = (e: any) => {
            if (isFirstLoadRef.current) return

            const currentNormalized = normalizeUrl(node.url)
            const targetNormalized = normalizeUrl(e.url)

            if (e.isMainFrame && targetNormalized !== currentNormalized) {
                spawnNode(e.url, node.id)
                if (webview.canGoBack()) {
                    webview.goBack()
                }
            }
        }

        // Did navigate (Standard navigation that slipped through)
        const handleDidNavigate = (e: any) => {
            // Ignore the very first navigation (loading the initial URL)
            if (isFirstLoadRef.current) {
                isFirstLoadRef.current = false
                return
            }

            const currentNormalized = normalizeUrl(node.url)
            const targetNormalized = normalizeUrl(e.url)

            if (targetNormalized !== currentNormalized) {
                spawnNode(e.url, node.id)
                if (webview.canGoBack()) {
                    webview.goBack()
                }
            }
        }

        // New window event (when clicking links with target="_blank")
        const handleNewWindow = (e: any) => {
            e.preventDefault()
            spawnNode(e.url, node.id)
        }

        // Did start loading
        const handleDidStartLoading = () => {
            updateNode(node.id, { title: 'Loading...' })
        }

        // Did finish loading
        const handleDidFinishLoad = () => {
            // Get the title after load
            if (webview.getTitle) {
                const title = webview.getTitle()
                if (title) {
                    updateNode(node.id, { title })
                }
            }
        }

        // Add event listeners
        webview.addEventListener('page-title-updated', handlePageTitleUpdated)
        webview.addEventListener('page-favicon-updated', handlePageFaviconUpdated)
        webview.addEventListener('will-navigate', handleWillNavigate)
        webview.addEventListener('did-navigate-in-page', handleDidNavigateInPage)
        webview.addEventListener('did-navigate', handleDidNavigate)
        webview.addEventListener('new-window', handleNewWindow)
        webview.addEventListener('did-start-loading', handleDidStartLoading)
        webview.addEventListener('did-finish-load', handleDidFinishLoad)

        // Cleanup
        return () => {
            if (webview) {
                webview.removeEventListener('page-title-updated', handlePageTitleUpdated)
                webview.removeEventListener('page-favicon-updated', handlePageFaviconUpdated)
                webview.removeEventListener('will-navigate', handleWillNavigate)
                webview.removeEventListener('did-navigate-in-page', handleDidNavigateInPage)
                webview.removeEventListener('did-navigate', handleDidNavigate)
                webview.removeEventListener('new-window', handleNewWindow)
                webview.removeEventListener('did-start-loading', handleDidStartLoading)
                webview.removeEventListener('did-finish-load', handleDidFinishLoad)
            }
        }
    }, [node.id, node.url, node.partition, updateNode, spawnNode])

    return (
        <div className="webview-container">
            <webview
                ref={webviewRef}
                src={node.url}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none'
                }}
            />
        </div>
    )
}

export default WebviewContainer

