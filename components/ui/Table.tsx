import React from "react";
import { Box } from "@telegraph/layout";

export const TableElement = (props) => (
  <Box
    as="table"
    border="px"
    borderColor="gray-4"
    mb="2"
    w="full"
    {...props}
    style={{ overflow: "hidden", borderCollapse: "collapse", textIndent: "0" }}
  />
);

export const ThElement = (props) => (
  <Box
    as="th"
    p="2"
    border="px"
    borderColor="gray-4"
    bg="gray-2"
    {...props}
    style={{
      fontSize: "12px",
      fontWeight: 600,
      color: "var(--tgph-gray-12)",
      lineHeight: "1.5",
      ...props.style,
    }}
  />
);

export const TdElement = (props) => (
  <Box
    as="td"
    p="2"
    border="px"
    borderColor="gray-4"
    {...props}
    style={{
      fontSize: "12px",
      color: "var(--tgph-gray-12)",
      lineHeight: "1.5",
      ...props.style,
    }}
  />
);

export const TheadElement = (props) => (
  <Box as="thead" {...props} style={{ textAlign: "left", ...props.style }} />
);

const Table = ({
  headers,
  rows,
  codeColumns = [0],
  codeCells = [],
  columnWidths = [],
}) => (
  <TableElement>
    <TheadElement>
      <tr>
        {headers.map((header, i) => (
          <ThElement
            key={i}
            style={columnWidths[i] ? { width: columnWidths[i] } : undefined}
          >
            {header}
          </ThElement>
        ))}
      </tr>
    </TheadElement>
    <tbody>
      {rows.map((row, i) => (
        <tr key={i}>
          {row.map((column, idx) => {
            const shouldFormatAsCode =
              codeColumns.includes(idx) ||
              codeCells.some(
                ([rowIdx, colIdx]) => rowIdx === i && colIdx === idx,
              );

            return shouldFormatAsCode ? (
              <TdElement key={idx}>
                <code>{column}</code>
              </TdElement>
            ) : (
              <TdElement key={idx}>{column}</TdElement>
            );
          })}
        </tr>
      ))}
    </tbody>
  </TableElement>
);

export default Table;
