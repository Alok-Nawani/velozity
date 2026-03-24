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
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      document.body.style.touchAction = '';
    };
  }, []);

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
      document.body.style.touchAction = '';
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
    if (e.button !== 0) return;
    
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;
    const pointerId = e.pointerId;

    const startDrag = () => {
      const clone = target.cloneNode(true) as HTMLElement;
      
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;
      clone.style.position = 'fixed';
      clone.style.top = '0';
      clone.style.left = '0';
      clone.style.zIndex = '9999';
      clone.style.opacity = '0.9';
      clone.style.boxShadow = '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)';
      clone.style.transform = `translate(${rect.left}px, ${rect.top}px) rotate(2deg)`;
      clone.style.transition = 'none';
      clone.style.pointerEvents = 'none';
      clone.style.margin = '0';
      
      document.body.appendChild(clone);
      ghostRef.current = clone;
      
      offsetRef.current = {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
      startPosRef.current = {
        x: rect.left,
        y: rect.top
      };

      target.setPointerCapture(pointerId);
      document.body.style.touchAction = 'none';
      useDnDStore.getState().startDrag(taskObj, status);
    };

    if (e.pointerType === 'touch') {
      timeoutRef.current = setTimeout(startDrag, 250);
      
      const cancelDrag = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        cleanupListeners();
      };
      
      const onMove = (moveEvent: PointerEvent) => {
        const dx = Math.abs(moveEvent.clientX - clientX);
        const dy = Math.abs(moveEvent.clientY - clientY);
        if (dx > 8 || dy > 8) {
          cancelDrag();
        }
      };

      const cleanupListeners = () => {
        target.removeEventListener('pointerup', cancelDrag);
        target.removeEventListener('pointercancel', cancelDrag);
        target.removeEventListener('pointermove', onMove);
      };

      target.addEventListener('pointerup', cancelDrag);
      target.addEventListener('pointercancel', cancelDrag);
      target.addEventListener('pointermove', onMove);
    } else {
      e.preventDefault();
      startDrag();
    }
  };

  return { handlePointerDown };
};
