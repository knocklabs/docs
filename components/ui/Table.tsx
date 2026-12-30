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

type CellProps = React.ComponentProps<"td"> & {
  // react-markdown passes the syntax tree node, which isn't an HTML attribute
  node?: unknown;
};

// Styled in styles/repeated.css. A long table has thousands of cells, and
// Telegraph components would repeat their styles inline on each one.
export const ThElement = ({ node: _node, ...props }: CellProps) => (
  <th {...props} className="docs-cell docs-th" />
);

export const TdElement = ({ node: _node, ...props }: CellProps) => (
  <td {...props} className="docs-cell" />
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
