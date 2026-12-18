import { keyframes, LinearProgress, linearProgressClasses, styled } from '@mui/material'

const bar1 = keyframes`
  0% {
    transform: translateX(-35%) scaleX(0.35);
  }
  60%, 100% {
    transform: translateX(100%) scaleX(0.9);
  }
`

const bar2 = keyframes`
  0% {
    transform: translateX(-200%) scaleX(2);
  }
  60%, 100% {
    transform: translateX(107%) scaleX(0.01);
  }
`

/**
 * LinearProgress that animates the indeterminate bars with `transform`. MUI animates `left` and
 * `right`, which causes a layout on each frame.
 */
export const OptimizedLinearProgress = styled(LinearProgress)({
  [`&.${linearProgressClasses.indeterminate} > .${linearProgressClasses.bar}`]: {
    width: '100%',
    transformOrigin: 'left center',
    willChange: 'transform',
  },
  [`&.${linearProgressClasses.indeterminate} > .${linearProgressClasses.bar1}`]: {
    animation: `${bar1} 2.1s cubic-bezier(0.65, 0.815, 0.735, 0.395) infinite`,
  },
  [`&.${linearProgressClasses.indeterminate} > .${linearProgressClasses.bar2}`]: {
    animation: `${bar2} 2.1s cubic-bezier(0.165, 0.84, 0.44, 1) 1.15s infinite`,
  },
})
