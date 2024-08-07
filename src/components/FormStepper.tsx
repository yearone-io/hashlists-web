import React from 'react';
import {
  Box,
  Flex,
  Stepper,
  Step,
  StepIndicator,
  StepStatus,
  StepTitle,
  StepSeparator,
  StepNumber,
} from '@chakra-ui/react';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import { FaCheckCircle } from 'react-icons/fa';

interface FormStepperProps {
  steps: { title: string; complete: boolean }[];
  activeStep: number;
}

const FormStepper: React.FC<FormStepperProps> = ({ steps, activeStep }) => {
  return (
    <Stepper
      bgColor={'#FFF8DD'}
      minWidth={'230px'}
      padding={4}
      index={activeStep}
      orientation="vertical"
      gap="3"
      border={'1px solid #053241'}
      borderRadius={'10px'}
    >
      {steps.map((step, index) => (
        <Step
          key={index}
          as={Flex}
          alignItems={'center'}
          opacity={step.complete || index === activeStep ? 1 : 0.6}
        >
          <StepIndicator
            border={'1px solid #053241'}
            color={'#053241'}
            fontWeight={600}
            sx={{
              '[data-status=complete] &': {
                border: '1px solid #053241',
              },
              '[data-status=active] &': {
                border: '1px solid #053241',
                background: '#053241',
                color: 'white',
              },
              '[data-status=incomplete] &': {
                border: '1px solid #053241',
              },
            }}
          >
            <StepStatus
              complete={<StepNumber />}
              incomplete={<StepNumber />}
              active={<StepNumber />}
            />
          </StepIndicator>
          <StepTitle
            style={{
              color: '#053241',
              fontWeight: '500',
              width: '100%',
              fontFamily: 'Montserrat',
            }}
          >
            {step.title}
          </StepTitle>
          <StepSeparator />
        </Step>
      ))}
    </Stepper>
  );
};

export default FormStepper;
