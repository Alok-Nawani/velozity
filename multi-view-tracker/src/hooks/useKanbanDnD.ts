import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { useDnDStore } from '../store/useDnDStore';
import type { Status } from '../types';

export const useCustomDnD = () => {
  const { updateTaskStatus } = useStore();
  const { activeTaskId, hoveredStatus, setHoveredStatus, endDrag } = useDnDStore();
  
  const ghostRef = useRef<HTMLElement | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const startPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!activeTaskId) return;

    const onPointerMove = (e: PointerEvent) => {
      if (!ghostRef.current) return;
      
      // Move ghost
      const x = e.clientX - offsetRef.current.x;
      const y = e.clientY - offsetRef.current.y;
      ghostRef.current.style.transform = `translate(${x}px, ${y}px)`;

      // Find drop target
      ghostRef.current.style.pointerEvents = 'none'; // so elementFromPoint works
      const target = document.elementFromPoint(e.clientX, e.clientY);
      ghostRef.current.style.pointerEvents = 'auto';

      const columnEl = target?.closest('[data-status]');
      if (columnEl) {
        const status = columnEl.getAttribute('data-status') as Status;
        if (hoveredStatus !== status) {
          setHoveredStatus(status);
        }
      } else {
        if (hoveredStatus !== null) setHoveredStatus(null);
      }
    };

    const onPointerUp = (_e: PointerEvent) => {
      const state = useDnDStore.getState();
      const finalStatus = state.hoveredStatus;
      
      if (finalStatus && finalStatus !== state.originStatus) {
        // Valid drop
        updateTaskStatus(activeTaskId, finalStatus);
        cleanup();
      } else {
        // Snap back
        if (ghostRef.current) {
          ghostRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0, 0, 1)';
          ghostRef.current.style.transform = `translate(${startPosRef.current.x}px, ${startPosRef.current.y}px)`;
          setTimeout(() => {
            cleanup();
          }, 300);
        } else {
            cleanup();
        }
      }
    };

    const cleanup = () => {
      if (ghostRef.current && ghostRef.current.parentNode) {
        ghostRef.current.parentNode.removeChild(ghostRef.current);
      }
      ghostRef.current = null;
      endDrag();
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
    };
  }, [activeTaskId, updateTaskStatus, hoveredStatus, setHoveredStatus, endDrag]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>, _taskId: string, taskObj: any, status: Status) => {
    // Only primary button
    if (e.button !== 0) return;
    
    // Create clone
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const clone = target.cloneNode(true) as HTMLElement;
    
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.position = 'fixed';
    clone.style.top = '0';
    clone.style.left = '0';
    clone.style.zIndex = '9999';
    clone.style.opacity = '0.9';
    clone.style.boxShadow = '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)';
    clone.style.transform = `translate(${rect.left}px, ${rect.top}px)`;
    clone.style.transition = 'none';
    clone.style.pointerEvents = 'auto'; // Will toggle during move
    clone.style.cursor = 'grabbing';
    clone.style.margin = '0';
    
    // Add rotation for effect
    clone.style.transform += ' rotate(2deg)';
    
    document.body.appendChild(clone);
    ghostRef.current = clone;
    
    offsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    startPosRef.current = {
      x: rect.left,
      y: rect.top
    };

    // Prevent default drag and select
    e.preventDefault();
    target.setPointerCapture(e.pointerId);

    // Initial state setup
    useDnDStore.getState().startDrag(taskObj, status);
  };

  return { handlePointerDown };
};
