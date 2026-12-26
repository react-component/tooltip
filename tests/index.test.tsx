import { UniqueProvider } from '@rc-component/trigger';
import { act, fireEvent, render } from '@testing-library/react';
import React from 'react';
import Tooltip, { type TooltipRef } from '../src';

const verifyContent = (wrapper: HTMLElement, content: string) => {
  expect(wrapper.querySelector('.x-content').textContent).toBe(content);
  fireEvent.click(wrapper.querySelector('.target'));
  expect(wrapper.querySelector('.rc-tooltip').classList.contains('rc-tooltip-hidden')).toBe(true);
};

describe('rc-tooltip', () => {
  window.requestAnimationFrame = window.setTimeout;
  window.cancelAnimationFrame = window.clearTimeout;
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  async function waitFakeTimers() {
    for (let i = 0; i < 100; i += 1) {
      await act(async () => {
        jest.advanceTimersByTime(100);
        await Promise.resolve();
      });
    }
  }

  describe('shows and hides itself on click', () => {
    it('using an element overlay', () => {
      const { container } = render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );

      fireEvent.click(container.querySelector('.target'));

      verifyContent(container, 'Tooltip content');
    });

    it('using a function overlay', () => {
      const { container } = render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={() => <strong className="x-content">Tooltip content</strong>}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      fireEvent.click(container.querySelector('.target'));
      verifyContent(container, 'Tooltip content');
    });

    it('access of ref', () => {
      const domRef = React.createRef<TooltipRef>();
      render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={() => <strong className="x-content">Tooltip content</strong>}
          ref={domRef}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      expect(domRef.current).toBeTruthy();
    });
  });

  describe('destroyOnHidden', () => {
    const destroyVerifyContent = async (wrapper: HTMLElement, content: string) => {
      fireEvent.click(wrapper.querySelector('.target'));
      await waitFakeTimers();

      expect(wrapper.querySelector('.x-content').textContent).toBe(content);

      fireEvent.click(wrapper.querySelector('.target'));
      await waitFakeTimers();
    };
    it('default value', () => {
      const { container } = render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      fireEvent.click(container.querySelector('.target'));
      verifyContent(container, 'Tooltip content');
    });

    it('should only remove tooltip when value is true', async () => {
      const { container } = render(
        <Tooltip
          destroyOnHidden
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      await destroyVerifyContent(container, 'Tooltip content');
      expect(document.querySelector('.x-content')).toBeFalsy();
    });
  });

  it('zIndex', () => {
    jest.useFakeTimers();

    const { container } = render(
      <Tooltip trigger={['click']} zIndex={903} overlay="Bamboo">
        <div className="target">Light</div>
      </Tooltip>,
    );
    fireEvent.click(container.querySelector('.target'));

    jest.runAllTimers();

    expect((container.querySelector('div.rc-tooltip') as HTMLElement).style.zIndex).toBe('903');

    jest.useRealTimers();
  });

  describe('showArrow', () => {
    it('should show tooltip arrow default', () => {
      const { container } = render(
        <Tooltip
          destroyOnHidden
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      fireEvent.click(container.querySelector('.target'));
      expect(container.querySelector('.rc-tooltip-arrow')).toBeTruthy();
    });
    it('should show tooltip arrow when showArrow is true', () => {
      const { container } = render(
        <Tooltip
          destroyOnHidden
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
          showArrow
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      fireEvent.click(container.querySelector('.target'));
      expect(container.querySelector('.rc-tooltip-arrow')).toBeTruthy();
    });
    it('should show tooltip arrow when showArrow is object', () => {
      const { container } = render(
        <Tooltip
          destroyOnHidden
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
          showArrow={{
            className: 'abc',
          }}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      fireEvent.click(container.querySelector('.target'));
      expect(container.querySelector('.rc-tooltip-arrow')).toBeTruthy();
      expect(container.querySelector('.rc-tooltip-arrow').classList.contains('abc')).toBeTruthy();
    });
    it('should hide tooltip arrow when showArrow is false', () => {
      const { container } = render(
        <Tooltip
          destroyOnHidden
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
          showArrow={false}
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );
      fireEvent.click(container.querySelector('.target'));
      expect(container.querySelector('.rc-tooltip').classList).not.toContain(
        'rc-tooltip-show-arrow',
      );
      expect(container.querySelector('.rc-tooltip-arrow')).toBeFalsy();
    });

    it('should merge arrow className from showArrow and classNames.arrow', () => {
      const { container } = render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
          showArrow={{
            className: 'from-showArrow',
          }}
          classNames={{
            arrow: 'from-classNames',
          }}
          visible
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );

      const arrowElement = container.querySelector('.rc-tooltip-arrow');
      expect(arrowElement).toHaveClass('from-showArrow');
      expect(arrowElement).toHaveClass('from-classNames');
    });

    it('should use arrowContent from showArrow object', () => {
      const { container } = render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
          showArrow={{
            content: <span className="custom-arrow-content">↑</span>,
          }}
          visible
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );

      expect(container.querySelector('.custom-arrow-content')).toBeTruthy();
      expect(container.querySelector('.custom-arrow-content').textContent).toBe('↑');
    });

    it('should use arrowContent prop when showArrow has no content', () => {
      const { container } = render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
          showArrow
          arrowContent={<span className="prop-arrow-content">→</span>}
          visible
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );

      expect(container.querySelector('.prop-arrow-content')).toBeTruthy();
      expect(container.querySelector('.prop-arrow-content').textContent).toBe('→');
    });

    it('should prioritize showArrow.content over arrowContent prop', () => {
      const { container } = render(
        <Tooltip
          trigger={['click']}
          placement="left"
          overlay={<strong className="x-content">Tooltip content</strong>}
          showArrow={{
            content: <span className="showArrow-content">↑</span>,
          }}
          arrowContent={<span className="prop-content">→</span>}
          visible
        >
          <div className="target">Click this</div>
        </Tooltip>,
      );

      expect(container.querySelector('.showArrow-content')).toBeTruthy();
      expect(container.querySelector('.prop-content')).toBeFalsy();
      expect(container.querySelector('.showArrow-content').textContent).toBe('↑');
    });
  });

  it('visible', () => {
    const App = () => {
      const [open, setOpen] = React.useState(false);
      return (
        <Tooltip overlay={<strong className="x-content">Tooltip content</strong>} visible={open}>
          <div
            className="target"
            onClick={() => {
              setOpen(true);
            }}
          />
        </Tooltip>
      );
    };
    const { container } = render(<App />);

    expect(container.querySelector('.x-content')).toBeFalsy();

    fireEvent.click(container.querySelector('.target'));
    expect(container.querySelector('.x-content')).toBeTruthy();
  });

  it('temporarily hides while disabled and restores without mouse leave', () => {
    const App = () => {
      const [disabled, setDisabled] = React.useState(false);

      return (
        <Tooltip disabled={disabled} overlay="Tooltip content">
          <button type="button" onClick={() => setDisabled((value) => !value)}>
            Toggle disabled
          </button>
        </Tooltip>
      );
    };

    const { container } = render(<App />);
    const button = container.querySelector('button');

    fireEvent.mouseEnter(button);
    expect(container.querySelector('.rc-tooltip')).not.toHaveClass('rc-tooltip-hidden');

    fireEvent.click(button);
    expect(container.querySelector('.rc-tooltip')).toHaveClass('rc-tooltip-hidden');

    fireEvent.click(button);
    expect(container.querySelector('.rc-tooltip')).not.toHaveClass('rc-tooltip-hidden');
  });

  it('ref support nativeElement', () => {
    const nodeRef = React.createRef<TooltipRef>();

    const { container } = render(
      <Tooltip ref={nodeRef} overlay={<div />}>
        <button />
      </Tooltip>,
    );

    expect(nodeRef.current.nativeElement).toBe(container.querySelector('button'));
  });
  describe('classNames and styles', () => {
    it('should apply custom classNames to all semantic elements', () => {
      const customClassNames = {
        root: 'custom-root',
        container: 'custom-container',
        arrow: 'custom-arrow',
      };

      const { container } = render(
        <Tooltip
          classNames={customClassNames}
          overlay={<div>Tooltip content</div>}
          visible
          showArrow
        >
          <button>Trigger</button>
        </Tooltip>,
      );

      const tooltipElement = container.querySelector('.rc-tooltip') as HTMLElement;
      const tooltipBodyElement = container.querySelector('.rc-tooltip-container') as HTMLElement;
      const tooltipArrowElement = container.querySelector('.rc-tooltip-arrow') as HTMLElement;

      // Verify classNames
      expect(tooltipElement).toHaveClass('custom-root');
      expect(tooltipBodyElement).toHaveClass('custom-container');
      expect(tooltipArrowElement).toHaveClass('custom-arrow');
    });

    it('should apply custom styles to all semantic elements', () => {
      const customStyles = {
        root: { backgroundColor: 'blue', zIndex: 1000 },
        container: { color: 'red', fontSize: '14px' },
        arrow: { borderColor: 'green' },
      };

      const { container } = render(
        <Tooltip styles={customStyles} overlay={<div>Tooltip content</div>} visible showArrow>
          <button>Trigger</button>
        </Tooltip>,
      );

      const tooltipElement = container.querySelector('.rc-tooltip') as HTMLElement;
      const tooltipBodyElement = container.querySelector('.rc-tooltip-container') as HTMLElement;
      const tooltipArrowElement = container.querySelector('.rc-tooltip-arrow') as HTMLElement;

      // Verify styles
      expect(tooltipElement).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)', zIndex: '1000' });
      expect(tooltipBodyElement).toHaveStyle({ color: 'rgb(255, 0, 0)', fontSize: '14px' });
      expect(tooltipArrowElement).toHaveStyle({ borderColor: 'green' });
    });

    it('should apply both classNames and styles simultaneously', () => {
      const customClassNames = {
        root: 'custom-root',
        container: 'custom-container',
        arrow: 'custom-arrow',
      };

      const customStyles = {
        root: { backgroundColor: 'blue' },
        container: { color: 'red' },
        arrow: { borderColor: 'green' },
      };

      const { container } = render(
        <Tooltip
          classNames={customClassNames}
          styles={customStyles}
          overlay={<div>Tooltip content</div>}
          visible
          showArrow
        >
          <button>Trigger</button>
        </Tooltip>,
      );

      const tooltipElement = container.querySelector('.rc-tooltip') as HTMLElement;
      const tooltipBodyElement = container.querySelector('.rc-tooltip-container') as HTMLElement;
      const tooltipArrowElement = container.querySelector('.rc-tooltip-arrow') as HTMLElement;

      // Verify that classNames and styles work simultaneously
      expect(tooltipElement).toHaveClass('custom-root');
      expect(tooltipElement).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)' });
      expect(tooltipBodyElement).toHaveClass('custom-container');
      expect(tooltipBodyElement).toHaveStyle({ color: 'rgb(255, 0, 0)' });
      expect(tooltipArrowElement).toHaveClass('custom-arrow');
      expect(tooltipArrowElement).toHaveStyle({ borderColor: 'green' });
    });

    it('should work with partial classNames and styles', () => {
      const partialClassNames = {
        container: 'custom-container',
      };

      const partialStyles = {
        root: { backgroundColor: 'blue' },
      };

      const { container } = render(
        <Tooltip
          classNames={partialClassNames}
          styles={partialStyles}
          overlay={<div>Tooltip content</div>}
          visible
          showArrow
        >
          <button>Trigger</button>
        </Tooltip>,
      );

      const tooltipElement = container.querySelector('.rc-tooltip') as HTMLElement;
      const tooltipBodyElement = container.querySelector('.rc-tooltip-container') as HTMLElement;
      const tooltipArrowElement = container.querySelector('.rc-tooltip-arrow') as HTMLElement;

      // Verify partial configuration takes effect
      expect(tooltipElement).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)' });
      expect(tooltipBodyElement).toHaveClass('custom-container');

      // Verify that unconfigured elements don't have custom class names or styles
      expect(tooltipElement).not.toHaveClass('custom-root');
      expect(tooltipArrowElement).not.toHaveClass('custom-arrow');
    });

    it('should pass uniqueContainer to Trigger as uniqueContainerClassName and uniqueContainerStyle', () => {
      // Test that the component renders without errors when uniqueContainer is provided
      expect(() => {
        render(
          <UniqueProvider>
            <Tooltip
              classNames={{ uniqueContainer: 'unique-container-class' }}
              styles={{ uniqueContainer: { color: 'red' } }}
              overlay={<div>Tooltip content</div>}
              visible
              unique
            >
              <button>Trigger</button>
            </Tooltip>
          </UniqueProvider>,
        );
      }).not.toThrow();

      // Test that uniqueContainer doesn't break the normal tooltip functionality
      // Note: The actual DOM behavior depends on @rc-component/trigger implementation
    });

    it('should not break when showArrow is false', () => {
      const customClassNames = {
        root: 'custom-root',
        container: 'custom-container',
        arrow: 'custom-arrow', // 即使配置了arrow，但不显示箭头时不应该报错
      };

      const customStyles = {
        root: { backgroundColor: 'blue' },
        container: { color: 'red' },
        arrow: { borderColor: 'green' },
      };

      const { container } = render(
        <Tooltip
          classNames={customClassNames}
          styles={customStyles}
          overlay={<div>Tooltip content</div>}
          visible
          showArrow={false}
        >
          <button>Trigger</button>
        </Tooltip>,
      );

      const tooltipElement = container.querySelector('.rc-tooltip') as HTMLElement;
      const tooltipBodyElement = container.querySelector('.rc-tooltip-container') as HTMLElement;
      const tooltipArrowElement = container.querySelector('.rc-tooltip-arrow');

      // Verify when arrow is not shown
      expect(tooltipArrowElement).toBeFalsy();

      // Other styles still take effect
      expect(tooltipElement).toHaveClass('custom-root');
      expect(tooltipElement).toHaveStyle({ backgroundColor: 'rgb(0, 0, 255)' });
      expect(tooltipBodyElement).toHaveClass('custom-container');
      expect(tooltipBodyElement).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    });
  });

  describe('children handling', () => {
    it('should expose tooltip content when the default trigger receives focus', () => {
      const { container } = render(
        <Tooltip overlay="tooltip content">
          <button>Trigger</button>
        </Tooltip>,
      );

      const trigger = container.querySelector('button');
      fireEvent.focus(trigger);

      const describedBy = trigger.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      expect(document.getElementById(describedBy)).toHaveTextContent('tooltip content');

      fireEvent.blur(trigger);
      expect(trigger).not.toHaveAttribute('aria-describedby');
    });

    it('should set aria-describedby immediately when defaultVisible is true', () => {
      const { container } = render(
        <Tooltip defaultVisible overlay="tooltip content">
          <button>Click me</button>
        </Tooltip>,
      );

      expect(container.querySelector('button')).toHaveAttribute('aria-describedby');
    });

    it('should remove aria-describedby when controlled hidden', () => {
      const overlay = 'tooltip content';
      const { container, rerender } = render(
        <Tooltip overlay={overlay} visible>
          <button>Click me</button>
        </Tooltip>,
      );

      expect(container.querySelector('button')).toHaveAttribute('aria-describedby');

      rerender(
        <Tooltip overlay={overlay} visible={false}>
          <button>Click me</button>
        </Tooltip>,
      );

      expect(container.querySelector('button')).not.toHaveAttribute('aria-describedby');
    });

    it('should preserve the child aria-describedby across visibility changes', () => {
      const overlay = 'tooltip content';
      const renderTooltip = (visible: boolean) => (
        <Tooltip id="tooltip-description" overlay={overlay} visible={visible}>
          <button aria-describedby="existing-description">Click me</button>
        </Tooltip>
      );
      const { container, rerender } = render(renderTooltip(false));
      const trigger = container.querySelector('button');

      expect(trigger).toHaveAttribute('aria-describedby', 'existing-description');

      rerender(renderTooltip(true));
      expect(trigger).toHaveAttribute(
        'aria-describedby',
        'existing-description tooltip-description',
      );

      rerender(renderTooltip(false));
      expect(trigger).toHaveAttribute('aria-describedby', 'existing-description');
    });

    it.each([
      [42, 'tip', '42 tip'],
      [0, '0', '0'],
    ])('preserves the numeric description ID %s', (childId, tooltipId, descriptions) => {
      const { getByRole } = render(
        <Tooltip id={tooltipId} overlay="tooltip content" visible>
          <button aria-describedby={childId as unknown as string}>Click me</button>
        </Tooltip>,
      );

      expect(getByRole('button')).toHaveAttribute('aria-describedby', descriptions);
    });

    it('should not duplicate a tooltip ID already listed on the child', () => {
      const descriptions = 'existing-description tooltip-description';
      const renderTooltip = (visible: boolean) => (
        <Tooltip id="tooltip-description" overlay="tooltip content" visible={visible}>
          <button aria-describedby={descriptions}>Click me</button>
        </Tooltip>
      );
      const { getByRole, rerender } = render(renderTooltip(false));
      const trigger = getByRole('button');

      expect(trigger).toHaveAttribute('aria-describedby', descriptions);

      rerender(renderTooltip(true));
      expect(trigger).toHaveAttribute('aria-describedby', descriptions);
      expect(document.getElementById('tooltip-description')).toHaveTextContent('tooltip content');
    });

    it('should set aria-describedby when overlay is a falsy but valid node like 0', () => {
      const { container } = render(
        <Tooltip overlay={0} visible>
          <button>Click me</button>
        </Tooltip>,
      );

      const trigger = container.querySelector('button');
      const describedBy = trigger.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      expect(document.getElementById(describedBy)).toHaveTextContent('0');
    });

    it('should not set aria-describedby when overlay is null or undefined', () => {
      const { container: nullContainer } = render(
        <Tooltip overlay={null} visible>
          <button>Click me</button>
        </Tooltip>,
      );
      expect(nullContainer.querySelector('button')).not.toHaveAttribute('aria-describedby');

      const { container: undefinedContainer } = render(
        <Tooltip overlay={undefined} visible>
          <button>Click me</button>
        </Tooltip>,
      );
      expect(undefinedContainer.querySelector('button')).not.toHaveAttribute('aria-describedby');
    });

    it('should preserve original props of children', () => {
      const onMouseEnter = jest.fn();

      const { container } = render(
        <Tooltip overlay="tip">
          <button className="custom-btn" onMouseEnter={onMouseEnter}>
            Click me
          </button>
        </Tooltip>,
      );

      const btn = container.querySelector('button');
      expect(btn).toHaveClass('custom-btn');

      // Trigger original event handler
      fireEvent.mouseEnter(btn);
      expect(onMouseEnter).toHaveBeenCalled();
    });

    it('should throw error when multiple children provided', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => {
        render(
          // @ts-expect-error
          <Tooltip overlay="tip">
            <button>First</button>
            <button>Second</button>
          </Tooltip>,
        );
      }).toThrow();

      errorSpy.mockRestore();
    });
  });
});
