import React from 'react';
import {
  Box,
  Flex,
  Step,
  Stepper,
  StepSeparator,
  StepTitle,
} from '@chakra-ui/react';
import { FaCheckCircle } from 'react-icons/fa';

interface FormStepperProps {
  steps: { title: string; complete: boolean }[];
  activeStep: number;
}

const FormStepper: React.FC<FormStepperProps> = ({
  steps,
  activeStep,
}: FormStepperProps) => {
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
      {steps.map(
        (step: { title: string; complete: boolean }, index: number) => (
          <Step
            key={index}
            as={Flex}
            alignItems={'center'}
            width="100%"
            opacity={activeStep === index ? 1 : 0.4}
          >
            <Flex
              alignItems="center"
              justifyContent="space-between"
              width="100%"
            >
              <StepTitle
                style={{
                  color: 'hashlists.grey',
                  fontWeight: '600',
                  width: '100%',
                  fontFamily: 'Montserrat',
                  letterSpacing: '10%',
                }}
              >
                {index + 1}. {step.title}
              </StepTitle>
              <Box>
                <FaCheckCircle />
              </Box>
            </Flex>
            <StepSeparator />
          </Step>
        )
      )}
    </Stepper>
  );
};

export default FormStepper;
