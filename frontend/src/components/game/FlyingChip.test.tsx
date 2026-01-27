import { render, act } from '@testing-library/react';
import { FlyingChip, useFlyingChip, FlyingChipData } from './FlyingChip';
import { renderHook } from '@testing-library/react';

describe('FlyingChip', () => {
  const mockChip = {
    id: 'white_1',
    color: 'white' as const,
    stars: 3,
    ownerId: null,
    locked: false,
  };

  const mockData: FlyingChipData = {
    chip: mockChip,
    startX: 100,
    startY: 200,
    endX: 300,
    endY: 400,
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('component export', () => {
    it('should be a valid React component', () => {
      expect(typeof FlyingChip).toBe('function');
    });
  });

  describe('rendering', () => {
    it('should render chip in portal', () => {
      const onComplete = jest.fn();
      render(<FlyingChip data={mockData} onComplete={onComplete} />);

      // The chip should be rendered in the body (portal)
      const chip = document.body.querySelector('.animate-chip-grab');
      expect(chip).toBeInTheDocument();
    });

    it('should display star count', () => {
      const onComplete = jest.fn();
      render(<FlyingChip data={mockData} onComplete={onComplete} />);

      expect(document.body.textContent).toContain('3');
    });

    it('should apply CSS custom properties for animation', () => {
      const onComplete = jest.fn();
      render(<FlyingChip data={mockData} onComplete={onComplete} />);

      const container = document.body.querySelector('.fixed.z-\\[100\\]') as HTMLElement;
      expect(container).toBeInTheDocument();
      expect(container.style.left).toBe('100px');
      expect(container.style.top).toBe('200px');
    });
  });

  describe('animation completion', () => {
    it('should call onComplete after animation duration', () => {
      const onComplete = jest.fn();
      render(<FlyingChip data={mockData} onComplete={onComplete} />);

      expect(onComplete).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(400);
      });

      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });
});

describe('useFlyingChip hook', () => {
  const mockChip = {
    id: 'white_1',
    color: 'white' as const,
    stars: 3,
    ownerId: null,
    locked: false,
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should start with no flying chip', () => {
    const { result } = renderHook(() => useFlyingChip());

    expect(result.current.flyingChip).toBeNull();
    expect(result.current.landingChipId).toBeNull();
  });

  it('should set flying chip when startFlyingChip is called', () => {
    const { result } = renderHook(() => useFlyingChip());

    const flyingData: FlyingChipData = {
      chip: mockChip,
      startX: 0,
      startY: 0,
      endX: 100,
      endY: 100,
    };

    act(() => {
      result.current.startFlyingChip(flyingData);
    });

    expect(result.current.flyingChip).toEqual(flyingData);
  });

  it('should clear flying chip and set landing chip when handleFlyingComplete is called', () => {
    const { result } = renderHook(() => useFlyingChip());

    const flyingData: FlyingChipData = {
      chip: mockChip,
      startX: 0,
      startY: 0,
      endX: 100,
      endY: 100,
    };

    act(() => {
      result.current.startFlyingChip(flyingData);
    });

    act(() => {
      result.current.handleFlyingComplete();
    });

    expect(result.current.flyingChip).toBeNull();
    expect(result.current.landingChipId).toBe('white_1');
  });

  it('should clear landing chip after delay', () => {
    const { result } = renderHook(() => useFlyingChip());

    const flyingData: FlyingChipData = {
      chip: mockChip,
      startX: 0,
      startY: 0,
      endX: 100,
      endY: 100,
    };

    act(() => {
      result.current.startFlyingChip(flyingData);
    });

    act(() => {
      result.current.handleFlyingComplete();
    });

    expect(result.current.landingChipId).toBe('white_1');

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(result.current.landingChipId).toBeNull();
  });
});
