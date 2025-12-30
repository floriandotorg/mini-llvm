export type IntermediateDataType = 'i32'

export type IntermediateDereferenced = {
  type: 'Dereferenced'
  registerNo: number
  dataType: IntermediateDataType
}

export type IntermediateImmediate = {
  type: 'Immediate'
  value: number
  dataType: IntermediateDataType
}

export type IntermediateRegister = {
  type: 'Register'
  no: number
  dataType: IntermediateDataType
}

export type IntermediateValue = IntermediateImmediate | IntermediateDereferenced | IntermediateRegister

export type IntermediateInstruction =
  | {
      type: 'Alloca'
      dataType: IntermediateDataType
      target: IntermediateRegister
    }
  | {
      type: 'Load'
      dataType: IntermediateDataType
      target: IntermediateRegister
      value: IntermediateDereferenced
    }
  | {
      type: 'Store'
      dataType: IntermediateDataType
      target: IntermediateDereferenced
      value: IntermediateImmediate | IntermediateRegister
    }
  | {
      type: 'Return'
      value: IntermediateRegister | IntermediateImmediate
    }
  | {
      type: 'Add' | 'Sub' | 'Mul' | 'Div' | 'Mod'
      dataType: IntermediateDataType
      left: IntermediateValue
      right: IntermediateValue
      target: IntermediateRegister
    }

export type IntermediateFunction = {
  name: string
  dataType: IntermediateDataType
  params: IntermediateRegister[]
  body: IntermediateInstruction[]
}
