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

const WebviewContainer = ({ node }: WebviewContainerProps) => {
    const webviewRef = useRef<any>(null)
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
            console.log('🛑 [WILL-NAVIGATE]', {
                url: e.url,
                currentUrl: node.url,
                webviewSrc: webview.src,
                isSame: e.url === node.url
            })

            // Only intercept if it's a different URL (not the same page)
            if (e.url !== node.url && e.url !== webview.src) {
                console.log('🚫 PREVENTING NAVIGATION & SPAWNING NODE')
                e.preventDefault()
                // Spawn new node
                spawnNode(e.url, node.id)
            }
        }

        // Did navigate in page (SPA / Hash changes)
        const handleDidNavigateInPage = (e: any) => {
            console.log('🔄 [DID-NAVIGATE-IN-PAGE]', {
                url: e.url,
                isMainFrame: e.isMainFrame
            })

            if (e.isMainFrame && e.url !== node.url) {
                console.log('⚡ [SPA INTERCEPT] Spawning node and reverting parent')
                spawnNode(e.url, node.id)
                if (webview.canGoBack()) {
                    webview.goBack()
                }
            }
        }

        // Did navigate (Standard navigation that slipped through)
        const handleDidNavigate = (e: any) => {
            console.log('⚓ [DID-NAVIGATE]', {
                url: e.url,
                httpResponseCode: e.httpResponseCode
            })

            if (e.url !== node.url) {
                console.log('⚡ [NAV INTERCEPT] Spawning node and reverting parent')
                spawnNode(e.url, node.id)
                if (webview.canGoBack()) {
                    webview.goBack()
                }
            }
        }

        // New window event (when clicking links with target="_blank")
        const handleNewWindow = (e: any) => {
            console.log('✨ [NEW-WINDOW]', e.url)
            e.preventDefault()
            // Spawn new node
            spawnNode(e.url, node.id)
        }

        // Did start loading
        const handleDidStartLoading = () => {
            console.log('⏳ [DID-START-LOADING]')
            updateNode(node.id, { title: 'Loading...' })
        }

        // Did finish loading
        const handleDidFinishLoad = () => {
            console.log('✅ [DID-FINISH-LOAD]')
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
