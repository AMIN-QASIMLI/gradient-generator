import {
  Button,
  Flex,
  HStack,
  Input,
  Radio,
  RadioGroup,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Text,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  useClipboard,
} from "@chakra-ui/react";
import { useFieldArray, useForm, Controller, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useState } from "react";

interface Color {
  value: number;
  color: string;
}

interface FormValues {
  gradientType: string;
  gradientDegree: number;
  colors: Color[];
}

const schema = yup.object().shape({
  gradientType: yup.string().required("Must be choosen"),
  gradientDegree: yup.number().min(0).max(360).required(),
  colors: yup
    .array()
    .of(
      yup.object().shape({
        color: yup.string().required("olor is valid"),
        value: yup
          .number()
          .min(0)
          .max(100)
          .required("Percent value must be between 0 and 100"),
      })
    )
    .min(2, "Ad leatest than 2 color"),
});

const items = [
  { label: "Linear", value: "linear" },
  { label: "Radial", value: "radial" },
];

export default function App() {
  const [previewColor, setPreviewColor] = useState("#051d11ff");
  const placeholder = "text to be copied...";
  const { onCopy, setValue, hasCopied } = useClipboard("");

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      gradientType: "linear",
      gradientDegree: 90,
      colors: [{ color: "#2345ff", value: 30 }],
    },
    resolver: yupResolver(schema),
  });

  const gradientType = useWatch({
    control,
    name: "gradientType",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "colors",
  });

  const onSubmit = (data: FormValues) => {
    if (data.gradientType === "radial") {
      const gradient = `radial-gradient(circle, ${data.colors
        .map((c) => `${c.color} ${c.value}%`)
        .join(", ")})`;
      setPreviewColor(gradient);
      setValue(gradient);
    } else {
      const gradient = `linear-gradient(${data.gradientDegree}deg, ${data.colors
        .map((c) => `${c.color} ${c.value}%`)
        .join(", ")})`;
      setPreviewColor(gradient);
      setValue(gradient);
    }
  };

  return (
    <Flex
      alignItems={"center"}
      justifyContent={"center"}
      w={"100%"}
      minHeight={"100vh"}
      bg={"#045a4570"}
    >
      <Flex
        minW={"800px"}
        minH={"400px"}
        bgColor={"#0b1a12ff"}
        borderRadius={"lg"}
        boxShadow={"lg"}
        gap={8}
        p={8}
        direction={"column"}
        alignItems={"center"}
        justifyContent={"center"}
      >
        <Text color={"#336c7eff"} fontWeight={"bolder"} fontSize={"32px"}>
          Digital Color Convert Expert
        </Text>

        <form
          style={{ width: "100%" }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <Flex gap={8} justifyContent="center">
            <Flex
              minW={"300px"}
              border={"1px solid #caf3caff"}
              bg={"#091f13"}
              borderRadius={"lg"}
              direction={"column"}
              p={4}
              gap={4}
            >
              <Text color={"#336c7eff"} fontWeight={"bolder"} fontSize={"24px"}>
                Parameters
              </Text>
              <Controller
                control={control}
                name="gradientType"
                render={({ field }) => (
                  <Flex direction={"column"} gap={2}>
                    <Text color={"#336c7eff"} fontWeight={"bold"}>
                      Gradient Type:
                    </Text>
                    <RadioGroup {...field}>
                      <HStack gap={6}>
                        {items.map((item) => (
                          <Radio key={item.value} value={item.value}>
                            {item.label}
                          </Radio>
                        ))}
                      </HStack>
                    </RadioGroup>
                    {errors.gradientType && (
                      <Text color="red.400" fontSize="sm">
                        {errors.gradientType.message}
                      </Text>
                    )}
                  </Flex>
                )}
              />
              <Controller
                control={control}
                name="gradientDegree"
                render={({ field }) => (
                  <Flex
                    direction={"column"}
                    gap={2}
                    display={gradientType === "radial" ? "none" : "flex"}
                  >
                    <Text color={"#336c7eff"} fontWeight={"bold"}>
                      Gradient Degree ({field.value}°)
                    </Text>
                    <Slider
                      min={0}
                      max={360}
                      step={1}
                      value={field.value}
                      onChange={field.onChange}
                    >
                      <SliderTrack>
                        <SliderFilledTrack />
                      </SliderTrack>
                      <SliderThumb />
                    </Slider>
                    {errors.gradientDegree && (
                      <Text color="red.400" fontSize="sm">
                        {errors.gradientDegree.message}
                      </Text>
                    )}
                  </Flex>
                )}
              />
              <Flex direction={"column"} gap={3}>
                <Text color={"#336c7eff"} fontWeight={"bold"}>
                  Color Points:
                </Text>
                {fields.map((field, index) => (
                  <Flex
                    key={field.id}
                    border={"1px solid #2d5f6eff"}
                    borderRadius={"md"}
                    p={2}
                    alignItems={"center"}
                    gap={2}
                  >
                    <Controller
                      control={control}
                      name={`colors.${index}.color`}
                      render={({ field }) => (
                        <Input type="color" {...field} w="80px" />
                      )}
                    />
                    <Controller
                      control={control}
                      name={`colors.${index}.value`}
                      render={({ field }) => (
                        <NumberInput
                          maxW={"80px"}
                          defaultValue={100}
                          min={0}
                          max={100}
                          {...field}
                        >
                          <NumberInputField />
                          <NumberInputStepper>
                            <NumberIncrementStepper />
                            <NumberDecrementStepper />
                          </NumberInputStepper>
                        </NumberInput>
                      )}
                    />
                    %
                    <Button
                      size="sm"
                      colorScheme="red"
                      onClick={() => remove(index)}
                    >
                      Delete
                    </Button>
                  </Flex>
                ))}
                {errors.colors && (
                  <Text color="red.400" fontSize="sm">
                    {errors.colors.message as string}
                  </Text>
                )}
                <Button
                  onClick={() => append({ color: "#ffffff", value: 50 })}
                  size="sm"
                  colorScheme="green"
                >
                  Add Color
                </Button>
              </Flex>

              <Button type="submit" colorScheme="teal" mt={4}>
                Apply Gradient
              </Button>
            </Flex>
            <Flex
              minW={"300px"}
              border={"1px solid #caf3caff"}
              bg={"#091f13"}
              borderRadius={"lg"}
              direction={"column"}
              p={4}
              gap={2}
              alignItems={"center"}
              justifyContent={"center"}
            >
              <Text color={"#336c7eff"} fontWeight={"bolder"} fontSize={"24px"}>
                Show Area
              </Text>
              <Flex
                grow={1}
                minW={"300px"}
                minH={"200px"}
                borderRadius={"lg"}
                bg={previewColor}
              ></Flex>
            </Flex>
          </Flex>
        </form>
        <Flex mb={2} grow={1}>
          <Input
            placeholder={placeholder}
            value={previewColor}
            onChange={(e) => {
              setValue(e.target.value);
            }}
            mr={2}
            minW={"300px"}
          />
          <Button onClick={onCopy}>{hasCopied ? "Copied!" : "Copy"}</Button>
        </Flex>
      </Flex>
    </Flex>
  );
}
