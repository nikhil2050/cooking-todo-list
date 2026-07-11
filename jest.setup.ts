const React = require("react");

jest.mock("framer-motion", () => {
  function MockDiv(props) {
    const cleanProps = { ...props };
    delete cleanProps.initial;
    delete cleanProps.animate;
    delete cleanProps.exit;
    delete cleanProps.variants;
    delete cleanProps.custom;
    delete cleanProps.whileTap;
    delete cleanProps.whileDrag;
    delete cleanProps.whileHover;
    delete cleanProps.onHoverStart;
    delete cleanProps.onHoverEnd;
    delete cleanProps.transition;
    delete cleanProps.style;
    return React.createElement("div", cleanProps);
  }
  MockDiv.displayName = "MockMotion";

  const handler = {
    get: () => MockDiv,
  };
  const motionProxy = new Proxy({}, handler);

  function AnimatePresence({ children }) {
    return children;
  }

  function ReorderGroup({ children, ...props }) {
    const clean = { ...props };
    delete clean.axis;
    delete clean.values;
    delete clean.onReorder;
    return React.createElement("div", clean, children);
  }

  function ReorderItem({ children, ...props }) {
    const clean = { ...props };
    delete clean.value;
    delete clean.whileDrag;
    return React.createElement("div", clean, children);
  }

  return {
    motion: motionProxy,
    AnimatePresence,
    Reorder: {
      Group: ReorderGroup,
      Item: ReorderItem,
    },
    useReducedMotion: () => false,
    useInView: () => true,
  };
});
