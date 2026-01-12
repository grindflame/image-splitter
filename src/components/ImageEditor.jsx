import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { splitImage, downloadBlobs } from '../utils/imageProcessing';
import { X, Download, ArrowLeft, Scissors, MoreHorizontal, MoreVertical, Trash2 } from 'lucide-react';

export function ImageEditor({ imageSrc, filename, onBack }) {
    const [lines, setLines] = useState([]); // { id: string, axis: 'x' | 'y', value: number }
    const [activeAxis, setActiveAxis] = useState('y'); // 'y' = horizontal cut (rows), 'x' = vertical cut (cols)
    const [hoverPos, setHoverPos] = useState(null); // number | null
    const [isSplitting, setIsSplitting] = useState(false);

    const imgRef = useRef(null);
    const containerRef = useRef(null);

    // Get image natural dimensions to convert screen clicks to actual pixels
    const [imgDim, setImgDim] = useState({ width: 0, height: 0 });
    const [_, setTick] = useState(0); // Force re-render on resize

    useEffect(() => {
        const handleResize = () => setTick(t => t + 1);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleImageLoad = (e) => {
        setImgDim({
            width: e.target.naturalWidth,
            height: e.target.naturalHeight
        });
    };

    // Convert client coordinate to image pixel coordinate
    const getImgPixel = (e) => {
        if (!imgRef.current) return null;
        const rect = imgRef.current.getBoundingClientRect();

        // Check if within bounds
        const clientX = e.clientX;
        const clientY = e.clientY;

        const buffer = 0;

        if (
            clientX < rect.left - buffer ||
            clientX > rect.right + buffer ||
            clientY < rect.top - buffer ||
            clientY > rect.bottom + buffer
        ) {
            return null;
        }

        const scaleX = imgRef.current.naturalWidth / rect.width;
        const scaleY = imgRef.current.naturalHeight / rect.height;

        const x = Math.max(0, Math.min(imgRef.current.naturalWidth, (clientX - rect.left) * scaleX));
        const y = Math.max(0, Math.min(imgRef.current.naturalHeight, (clientY - rect.top) * scaleY));

        return activeAxis === 'y' ? y : x;
    };

    const handleMouseMove = (e) => {
        const val = getImgPixel(e);
        setHoverPos(val);
    };

    const handleLeave = () => {
        setHoverPos(null);
    };

    const handleClick = (e) => {
        const val = getImgPixel(e);
        if (val !== null) {
            // Add line
            setLines(prev => [...prev, {
                id: uuidv4(),
                axis: activeAxis,
                value: val
            }]);
        }
    };

    const removeLine = (id, e) => {
        e.stopPropagation(); // Prevent adding new line
        setLines(lines.filter(l => l.id !== id));
    };

    const handleSplit = async () => {
        setIsSplitting(true);
        try {
            // Small delay to allow UI to update
            await new Promise(r => setTimeout(r, 100));
            const blobs = await splitImage(imageSrc, lines, filename.split('.')[0]);
            downloadBlobs(blobs);
        } catch (err) {
            console.error(err);
            alert('Failed to split image');
        } finally {
            setIsSplitting(false);
        }
    };

    const addEvenSplits = (count, axis = 'y') => {
        const max = axis === 'y' ? imgDim.height : imgDim.width;
        const step = max / count;
        const newLines = [];
        for (let i = 1; i < count; i++) {
            newLines.push({
                id: uuidv4(),
                axis,
                value: step * i
            });
        }
        setLines(prev => [...prev, ...newLines]);
    };

    // Calculate style for a line based on current image render size
    const getLineStyle = (line) => {
        if (!imgRef.current) return {};
        const rect = imgRef.current.getBoundingClientRect();
        const scaleX = rect.width / imgRef.current.naturalWidth;
        const scaleY = rect.height / imgRef.current.naturalHeight;

        if (line.axis === 'y') {
            // Horizontal line
            return {
                top: line.value * scaleY,
                left: 0,
                right: 0,
                height: 2,
            };
        } else {
            // Vertical line
            return {
                left: line.value * scaleX,
                top: 0,
                bottom: 0,
                width: 2,
            };
        }
    };

    return (
        <div className="flex flex-col h-full w-full">
            {/* Toolbar */}
            <header className="toolbar">
                <div className="tool-group">
                    <button onClick={onBack} className="btn">
                        <ArrowLeft size={16} /> Back
                    </button>
                    <div className="divider"></div>
                    <div className="toggle-group">
                        <button
                            onClick={() => setActiveAxis('y')}
                            className={`toggle-btn ${activeAxis === 'y' ? 'active' : ''}`}
                        >
                            <MoreVertical size={16} className="rotate-90" style={{ transform: 'rotate(90deg)' }} /> Horizontal Cut
                        </button>
                        <button
                            onClick={() => setActiveAxis('x')}
                            className={`toggle-btn ${activeAxis === 'x' ? 'active' : ''}`}
                        >
                            <MoreVertical size={16} /> Vertical Cut
                        </button>
                    </div>
                </div>

                <div className="tool-group">
                    <button onClick={() => setLines([])} className="btn btn-danger">
                        <Trash2 size={16} /> Clear All
                    </button>
                    <button onClick={() => addEvenSplits(2, activeAxis)} className="btn">
                        Split in Half
                    </button>
                    <button onClick={() => addEvenSplits(3, activeAxis)} className="btn">
                        Split in Thirds
                    </button>
                    <button onClick={handleSplit} disabled={lines.length === 0 || isSplitting} className="btn btn-primary" style={{ marginLeft: '1rem' }}>
                        {isSplitting ? 'Processing...' : (
                            <>
                                <Download size={16} /> Export {lines.length > 0 ? (activeAxis === 'y' ? lines.filter(l => l.axis === 'y').length + 1 : 'Grid') : 1} Parts
                            </>
                        )}
                    </button>
                </div>
            </header>

            {/* Workspace */}
            <div className="workspace">
                <div className="canvas-container"
                    ref={containerRef}>
                    <img
                        ref={imgRef}
                        src={imageSrc}
                        alt="To Split"
                        onLoad={handleImageLoad}
                        onMouseMove={handleMouseMove}
                        onMouseLeave={handleLeave}
                        onClick={handleClick}
                        className="canvas-img"
                        draggable={false}
                    />

                    {/* Render Lines */}
                    {lines.map(line => (
                        <div
                            key={line.id}
                            className="cut-line"
                            style={getLineStyle(line)}
                        >
                            {/* Delete handle */}
                            <button
                                onClick={(e) => removeLine(line.id, e)}
                                className="delete-handle"
                                title="Remove Cut"
                            >
                                <X size={12} />
                            </button>
                        </div>
                    ))}

                    {/* Hover Guide */}
                    {hoverPos !== null && (
                        <div
                            className="guide-line"
                            style={getLineStyle({ axis: activeAxis, value: hoverPos })}
                        />
                    )}
                </div>

                <div className="info-panel">
                    {imgDim.width} x {imgDim.height}px
                    <br />
                    {lines.length} cuts defined
                </div>
            </div>
        </div>
    );
}
